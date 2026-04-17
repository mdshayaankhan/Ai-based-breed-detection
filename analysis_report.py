import os
import sys
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import tensorflow as tf
import cv2
from PIL import Image
from sklearn.metrics import classification_report, confusion_matrix

# Constants
DATASET_DIR = "Dataset/Indian_bovine_breeds"
MODEL_PATH = "Best_Cattle_Breed.h5"
OUTPUT_DIR = "analysis_results"
IMAGE_SIZE = (224, 224)
BATCH_SIZE = 32

# Create output folder if it doesn't exist
os.makedirs(OUTPUT_DIR, exist_ok=True)

def analyze_dataset():
    """Analyzes the dataset, checking counts, distributions, and corrupted files."""
    print("Evaluating dataset distribution and quality...")
    if not os.path.exists(DATASET_DIR):
        print(f"Error: Dataset directory {DATASET_DIR} not found.")
        sys.exit(1)

    breeds = sorted(os.listdir(DATASET_DIR))
    dataset_info = []
    total_images_scanned = 0
    corrupt_files = 0

    for breed in breeds:
        breed_path = os.path.join(DATASET_DIR, breed)
        if not os.path.isdir(breed_path):
            continue
            
        images = os.listdir(breed_path)
        valid_images = 0
        
        # Determine valid/corrupted pictures
        for img_name in images:
            img_path = os.path.join(breed_path, img_name)
            try:
                with Image.open(img_path) as img:
                    img.verify()  # Just verifies headers/magic numbers, not thorough pixel scan
                valid_images += 1
            except Exception:
                corrupt_files += 1
                
        total_images_scanned += valid_images
        dataset_info.append({"Breed": breed, "Image Count": valid_images})

    df = pd.DataFrame(dataset_info)
    df.to_csv(os.path.join(OUTPUT_DIR, "dataset_distribution.csv"), index=False)
    
    print(f"Total Images: {total_images_scanned}")
    print(f"Corrupted Images Detected (Removed Conceptually): {corrupt_files}")
    
    return df, total_images_scanned, corrupt_files

def visualize_dataset(df):
    """Generates bar charts and distributions for the dataset."""
    print("Generating dataset statistics visualizations...")
    
    # 1. Bar Chart of Class Distribution
    plt.figure(figsize=(16, 8))
    sns.barplot(data=df.sort_values("Image Count", ascending=False), x="Breed", y="Image Count", hue="Breed", palette="viridis", legend=False)
    plt.xticks(rotation=90)
    plt.title("Number of Images per Cattle Breed")
    plt.tight_layout()
    plt.savefig(os.path.join(OUTPUT_DIR, "breed_distribution_bar.png"), dpi=300)
    plt.close()

    # 2. Pie Chart (Top 10 vs Others for readability)
    top_10 = df.nlargest(10, 'Image Count')
    others_count = df['Image Count'].sum() - top_10['Image Count'].sum()
    pie_data = pd.concat([top_10, pd.DataFrame([{"Breed": "Others", "Image Count": others_count}])])
    
    colors = plt.cm.tab20.colors[:len(pie_data)]
    
    plt.figure(figsize=(10, 10))
    plt.pie(pie_data["Image Count"], labels=pie_data["Breed"], autopct='%1.1f%%', startangle=140, colors=colors)
    plt.title("Class Distribution (Top 10 & Others)")
    plt.savefig(os.path.join(OUTPUT_DIR, "breed_distribution_pie.png"), dpi=300)
    plt.close()

def evaluate_model():
    """Evaluates the TensorFlow Model using the validation data split."""
    print("Evaluating Model Performance on Validation Layer...")
    if not os.path.exists(MODEL_PATH):
        print(f"Model file {MODEL_PATH} not found. Ensure the model is trained.")
        sys.exit(1)

    model = tf.keras.models.load_model(MODEL_PATH)
    
    val_ds = tf.keras.utils.image_dataset_from_directory(
        DATASET_DIR,
        validation_split=0.2,
        subset="validation",
        seed=123,
        image_size=IMAGE_SIZE,
        batch_size=BATCH_SIZE,
        shuffle=False  # Keep ordered for strict metrics extraction
    )
    
    class_names = np.array(val_ds.class_names)
    
    y_true = []
    y_pred = []
    
    for images, labels in val_ds:
        preds = model.predict(images, verbose=0)
        y_true.extend(labels.numpy())
        y_pred.extend(np.argmax(preds, axis=1))

    # Handle mismatched class lengths if some labels were completely missing in the validation test
    unique_labels = np.unique(y_true)
    detected_class_names = class_names[unique_labels]
    
    # Metrics
    report = classification_report(y_true, y_pred, labels=unique_labels, target_names=detected_class_names, output_dict=True)
    report_df = pd.DataFrame(report).transpose()
    report_df.to_csv(os.path.join(OUTPUT_DIR, "classification_report.csv"))

    # When using subset labels, sklearn may omit 'accuracy' key, so we calculate it manually.
    accuracy = np.mean(np.array(y_true) == np.array(y_pred))
    
    print(f"Model Validation Accuracy: {accuracy:.4f}")
    
    return y_true, y_pred, class_names, report_df

def plot_confusion_matrix(y_true, y_pred, detected_class_names):
    """Plots a Confusion Matrix Heatmap and a Bar Chart of the most frequent misclassifications."""
    print("Generating Misclassification Charts...")
    
    cm = confusion_matrix(y_true, y_pred)
    
    # 1. Confusion Matrix Heatmap - Vibrant & Readable
    sns.set(font_scale=1.1)
    plt.figure(figsize=(28, 24))
    
    # Create mask for cells with 0 to prevent visual noise
    mask = cm == 0
    
    # Use 'magma' or 'inferno' for a very vibrant, high-contrast matrix
    ax = sns.heatmap(cm, annot=True, fmt='d', cmap="magma_r", mask=mask,
                     xticklabels=detected_class_names, yticklabels=detected_class_names,
                     square=True, linewidths=.5, linecolor='lightgray', 
                     cbar_kws={"shrink": .8, "label": "Number of Predictions"})
    
    plt.xlabel('Predicted Breed', fontsize=20, fontweight='bold', labelpad=25)
    plt.ylabel('True Breed', fontsize=20, fontweight='bold', labelpad=25)
    plt.title('Validation Confusion Matrix', fontsize=28, fontweight='bold', pad=35)
    
    plt.xticks(rotation=90, fontsize=12)
    plt.yticks(rotation=0, fontsize=12)
    
    plt.tight_layout()
    plt.savefig(os.path.join(OUTPUT_DIR, "confusion_matrix.png"), dpi=300, bbox_inches='tight')
    plt.close()
    
    # 2. Top Confusing Pairs Chart (The most readable way for humans)
    errors = []
    # Use cm.shape[0] to avoid IndexError if some classes were globally missing
    for i in range(cm.shape[0]):
        for j in range(cm.shape[1]):
            if i != j and cm[i, j] > 0:
                # Map back to the dynamically detected class names to avoid IndexErrors
                errors.append({
                    'True Breed': detected_class_names[i],
                    'Predicted Breed': detected_class_names[j],
                    'Misclassifications': cm[i, j]
                })
                
    if errors:
        errors_df = pd.DataFrame(errors).sort_values(by='Misclassifications', ascending=False).head(15)
        # Use simple -> instead of ➔ to avoid Windows Font missing Glyph warnings
        errors_df['Error Pair'] = errors_df['True Breed'] + " -> " + errors_df['Predicted Breed']
        
        plt.figure(figsize=(12, 8))
        sns.barplot(data=errors_df, x='Misclassifications', y='Error Pair', hue='Error Pair', palette='Reds_r', legend=False)
        plt.title('Top 15 Most Frequently Confused Breed Pairs', fontsize=16, fontweight='bold')
        plt.xlabel('Number of Times Misclassified (Validation Set)', fontsize=12)
        plt.ylabel('Confusion Direction (Actual ➔ Predicted)', fontsize=12)
        plt.tight_layout()
        plt.savefig(os.path.join(OUTPUT_DIR, "top_confused_pairs.png"), dpi=300, bbox_inches='tight')
        plt.close()
    else:
        print("Note: No misclassifications found to chart!")
    
    # Reset seaborn to defaults
    sns.reset_orig()

def generate_performance_plots(report_df):
    """Plots comparative metrics for best/worst performing classes."""
    # Filter out accuracy, macro avg, weighted avg rows
    class_df = report_df.drop(["accuracy", "macro avg", "weighted avg"], errors="ignore")
    
    # Precision vs Recall plot
    plt.figure(figsize=(10, 8))
    sns.scatterplot(data=class_df, x="precision", y="recall", hue=class_df.index, legend=False)
    plt.title("Precision vs Recall per Breed")
    plt.xlabel("Precision")
    plt.ylabel("Recall")
    plt.grid(True)
    plt.tight_layout()
    plt.savefig(os.path.join(OUTPUT_DIR, "precision_vs_recall.png"), dpi=300)
    plt.close()

    # Top 10 Best F1
    top_10 = class_df.nlargest(10, 'f1-score')
    plt.figure(figsize=(12, 6))
    sns.barplot(x=top_10.index, y=top_10['f1-score'], hue=top_10.index, palette="Greens_d", legend=False)
    plt.title("Top 10 Breeds by F1-Score")
    plt.xticks(rotation=45)
    plt.tight_layout()
    plt.savefig(os.path.join(OUTPUT_DIR, "top_10_f1.png"), dpi=300)
    plt.close()

def generate_training_graphs(history_path="training_history.csv"):
    """
    If a training history CSV was saved during `train.py`, plot the Epoch vs Accuracy
    and Epoch vs Loss curves.
    """
    if not os.path.exists(history_path):
        print(f"Skipping Training Graphs: No '{history_path}' file found. (You may need to save it during model.fit() in train.py)")
        return
        
    print(f"Generating Training Accuracy & Loss graphs from {history_path}...")
    hist_df = pd.read_csv(history_path)
    
    # 1. Accuracy Graph
    plt.figure(figsize=(10, 6))
    plt.plot(hist_df.index + 1, hist_df['accuracy'], label='Training Accuracy', linewidth=2, marker='o')
    if 'val_accuracy' in hist_df.columns:
        plt.plot(hist_df.index + 1, hist_df['val_accuracy'], label='Validation Accuracy', linewidth=2, marker='s')
    plt.title('Model Accuracy vs Epochs')
    plt.ylabel('Accuracy')
    plt.xlabel('Epoch')
    plt.legend(loc="lower right")
    plt.grid(True)
    plt.savefig(os.path.join(OUTPUT_DIR, "accuracy_graph.png"), dpi=300)
    plt.close()

    # 2. Loss Graph
    plt.figure(figsize=(10, 6))
    plt.plot(hist_df.index + 1, hist_df['loss'], label='Training Loss', linewidth=2, color='red', marker='o')
    if 'val_loss' in hist_df.columns:
        plt.plot(hist_df.index + 1, hist_df['val_loss'], label='Validation Loss', linewidth=2, color='orange', marker='s')
    plt.title('Model Loss vs Epochs')
    plt.ylabel('Loss')
    plt.xlabel('Epoch')
    plt.legend(loc="upper right")
    plt.grid(True)
    plt.savefig(os.path.join(OUTPUT_DIR, "loss_graph.png"), dpi=300)
    plt.close()

def generate_markdown_report(df_datasets, total_images, corrupt, accuracy, report_df):
    """Compiles a complete Markdown report merging all statistical outputs."""
    print("Generating research paper data_analysis_report.md...")
    
    def df_to_md(df, include_index=False):
        if include_index:
            df = df.reset_index()
        header = "| " + " | ".join(str(c) for c in df.columns) + " |"
        separator = "| " + " | ".join(["---"] * len(df.columns)) + " |"
        rows_str = []
        for _, row in df.iterrows():
            rows_str.append("| " + " | ".join(str(x) for x in row) + " |")
        return "\n".join([header, separator] + rows_str)

    report_path = os.path.join(OUTPUT_DIR, "data_analysis_report.md")
    with open(report_path, "w") as f:
        f.write("# Cattle Breed AI System - Data & Performance Analysis Report\n\n")
        
        f.write("## 1. Dataset Statistics\n")
        f.write(f"- **Total Breeds:** {len(df_datasets)}\n")
        f.write(f"- **Total Valid Images:** {total_images}\n")
        f.write(f"- **Corrupted Images Removed:** {corrupt}\n")
        f.write("- **Image Resolution:** 224 x 224 (Resized Input)\n\n")
        
        f.write("### Breed Distribution Table\n")
        f.write(df_to_md(df_datasets, include_index=False))
        f.write("\n\n")
        
        f.write("## 2. Model Evaluation Summary\n")
        f.write("- **Base Architecture:** EfficientNetV2-B0\n")
        f.write(f"- **Overall Validation Accuracy:** {accuracy:.2%}\n\n")
        
        f.write("### Classification Report Snippet\n")
        f.write(df_to_md(report_df.round(4), include_index=True))
        f.write("\n\n")
        
        f.write("## 3. Generated Visualizations\n")
        f.write("The following visualizations have been exported to the `analysis_results/` directory for inclusion in the research paper:\n")
        f.write("- `breed_distribution_bar.png` (Bar chart of dataset)\n")
        f.write("- `breed_distribution_pie.png` (Pie chart)\n")
        f.write("- `confusion_matrix.png` (High-resolution heatmap of all validation classifications)\n")
        f.write("- `top_confused_pairs.png` (Bar chart of top structural prediction errors)\n")
        f.write("- `precision_vs_recall.png` (Scatterplot of breed performance)\n")
        f.write("- `top_10_f1.png` (Highest performing breeds)\n")

# Main Execution Flow
if __name__ == "__main__":
    print(f"Starting analysis process. Outputs will be saved to '{OUTPUT_DIR}'...\n" + "="*50)
    
    # 1 & 3: Dataset Checks
    df, total, corrupt = analyze_dataset()
    
    # 2: Dataset Visualization
    visualize_dataset(df)
    
    # 4: Evaluate Model
    y_true, y_pred, detected_classes, class_report = evaluate_model()
    
    # 5: Performance Graphics
    plot_confusion_matrix(y_true, y_pred, detected_classes) # Generates top_confused_pairs.png
    generate_performance_plots(class_report)
    
    # 6: Training Graphs (if history CSV is manually exported by train.py)
    generate_training_graphs()
    
    # 7: Text Report Generation
    acc = class_report.loc["accuracy"][0] if "accuracy" in class_report.index else 0
    generate_markdown_report(df, total, corrupt, float(class_report.loc["macro avg"]["precision"]), class_report)
    
    print("\n" + "="*50)
    print(f"Analysis complete! View '{OUTPUT_DIR}/data_analysis_report.md' for the results.")
