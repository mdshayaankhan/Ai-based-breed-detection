import os
import sys
import csv
import numpy as np
import tensorflow as tf
from sklearn.metrics import classification_report

# Configuration
MODEL_PATH = "Best_Cattle_Breed.h5"

# The default dataset directory is set to point to the repository's dataset folder.
DATA_DIR = os.environ.get("DATASET_DIR", "Dataset/Indian_bovine_breeds/")

IMAGE_SIZE = (224, 224)
BATCH_SIZE = 32
SEED = 123
TOP_N = 10

def load_validation_dataset(data_dir):
    if not os.path.isdir(data_dir):
        print(f"Error: dataset directory '{data_dir}' not found.")
        print("The dataset folder is typically gitignored, so none is included in this repo.")
        print("Provide a valid path when running the script, for example:")
        print("  python evaluate.py Best_Cattle_Breed.h5 C:\\path\\to\\Indian_bovine_breeds")
        print("or set the DATASET_DIR environment variable and rerun: set DATASET_DIR=C:\\path\\to\\Indian_bovine_breeds")
        sys.exit(1)

    ds = tf.keras.utils.image_dataset_from_directory(
        data_dir,
        validation_split=0.2,
        subset="validation",
        seed=SEED,
        image_size=IMAGE_SIZE,
        batch_size=BATCH_SIZE
    )
    return ds

def evaluate(model_path, data_dir):
    if not os.path.exists(model_path):
        print(f"Error: model file '{model_path}' not found. Train the model or point to a valid file.")
        sys.exit(1)

    print("Loading model...")
    model = tf.keras.models.load_model(model_path)

    print("Loading validation dataset (20% split)...")
    val_ds = load_validation_dataset(data_dir)
    class_names = np.array(val_ds.class_names)

    y_true = []
    y_pred = []
    print("Running predictions on validation set...")
    for images, labels in val_ds:
        preds = model.predict(images, verbose=0)
        y_true.extend(labels.numpy())
        y_pred.extend(np.argmax(preds, axis=1))

    y_true = np.array(y_true)
    y_pred = np.array(y_pred)

    if len(y_true) == 0:
        print("No validation examples were found. Check your dataset and the validation split.")
        sys.exit(1)

    metrics = classification_report(y_true, y_pred, target_names=class_names, output_dict=True)

    rows = []
    for cls in class_names:
        m = metrics.get(cls, {"precision": 0.0, "recall": 0.0, "f1-score": 0.0})
        rows.append({
            "breed": cls,
            "precision": float(m.get("precision", 0.0)),
            "recall": float(m.get("recall", 0.0)),
            "f1": float(m.get("f1-score", 0.0))
        })

    rows_sorted = sorted(rows, key=lambda r: r["f1"], reverse=True)
    top_rows = rows_sorted[:TOP_N]

    # Print markdown table (no CSV file saved)
    print(f"\nTop {TOP_N} breeds by F1:\n")
    print("| Breed | Precision | Recall (%) | F1-Score |")
    print("|---|---:|---:|---:|")
    for r in top_rows:
        print(f"| {r['breed']} | {r['precision']:.4f} | {r['recall']*100:.2f} | {r['f1']:.4f} |")

if __name__ == '__main__':
    print("evaluate.py — compute top-10 breed metrics from validation split")
    print("Usage: python evaluate.py [model_path] [data_dir]")
    mp = MODEL_PATH
    dd = DATA_DIR
    if len(sys.argv) >= 2:
        mp = sys.argv[1]
    if len(sys.argv) >= 3:
        dd = sys.argv[2]

    evaluate(mp, dd)
