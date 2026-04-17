# Cattle Breed AI System - Data & Performance Analysis Report

## 1. Dataset Statistics
- **Total Breeds:** 41
- **Total Valid Images:** 5949
- **Corrupted Images Removed:** 0
- **Image Resolution:** 224 x 224 (Resized Input)

### Breed Distribution Table
| Breed | Image Count |
| --- | --- |
| Alambadi | 99 |
| Amritmahal | 94 |
| Ayrshire | 234 |
| Banni | 109 |
| Bargur | 94 |
| Bhadawari | 86 |
| Brown_Swiss | 225 |
| Dangi | 82 |
| Deoni | 99 |
| Gir | 372 |
| Guernsey | 119 |
| Hallikar | 186 |
| Hariana | 130 |
| Holstein_Friesian | 328 |
| Jaffrabadi | 102 |
| Jersey | 203 |
| Kangayam | 91 |
| Kankrej | 179 |
| Kasargod | 95 |
| Kenkatha | 55 |
| Kherigarh | 36 |
| Khillari | 113 |
| Krishna_Valley | 136 |
| Malnad_gidda | 107 |
| Mehsana | 95 |
| Murrah | 173 |
| Nagori | 89 |
| Nagpuri | 187 |
| Nili_Ravi | 89 |
| Nimari | 84 |
| Ongole | 191 |
| Pulikulam | 125 |
| Rathi | 149 |
| Red_Dane | 167 |
| Red_Sindhi | 166 |
| Sahiwal | 439 |
| Surti | 64 |
| Tharparkar | 217 |
| Toda | 124 |
| Umblachery | 76 |
| Vechur | 140 |

## 2. Model Evaluation Summary
- **Base Architecture:** EfficientNetV2-B0
- **Overall Validation Accuracy:** 87.22%

### Classification Report Snippet
| index | precision | recall | f1-score | support |
| --- | --- | --- | --- | --- |
| Red_Sindhi | 0.6 | 0.0233 | 0.0448 | 129.0 |
| Sahiwal | 0.6777 | 0.9339 | 0.7854 | 439.0 |
| Surti | 0.9286 | 0.2031 | 0.3333 | 64.0 |
| Tharparkar | 0.9904 | 0.4747 | 0.6417 | 217.0 |
| Toda | 1.0 | 0.4194 | 0.5909 | 124.0 |
| Umblachery | 1.0 | 0.3421 | 0.5098 | 76.0 |
| Vechur | 0.9091 | 0.2857 | 0.4348 | 140.0 |
| micro avg | 0.7612 | 0.5442 | 0.6346 | 1189.0 |
| macro avg | 0.8722 | 0.3832 | 0.4773 | 1189.0 |
| weighted avg | 0.8213 | 0.5442 | 0.5753 | 1189.0 |

## 3. Generated Visualizations
The following visualizations have been exported to the `analysis_results/` directory for inclusion in the research paper:
- `breed_distribution_bar.png` (Bar chart of dataset)
- `breed_distribution_pie.png` (Pie chart)
- `confusion_matrix.png` (High-resolution heatmap of all validation classifications)
- `top_confused_pairs.png` (Bar chart of top structural prediction errors)
- `precision_vs_recall.png` (Scatterplot of breed performance)
- `top_10_f1.png` (Highest performing breeds)
