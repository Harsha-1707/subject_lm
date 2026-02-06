import os
import json
import kagglehub
import pandas as pd
from typing import List, Dict

def fetch_engineering_data(dataset_handle: str = "jainshukham/civil-engineering-global-project-dataset"):
    """
    Fetches engineering data from Kaggle and returns the local path.
    Default dataset is a placeholder for engineering related texts.
    In a real scenario, we'd use a more text-heavy dataset.
    """
    print(f"Fetching dataset {dataset_handle}...")
    path = kagglehub.dataset_download(dataset_handle)
    print(f"Dataset downloaded to {path}")
    return path

def process_to_squad_format(input_path: str, output_path: str):
    """
    Converts raw CSV/CSV-like data to a simplified SQuAD format for QG.
    SQuAD format: { "data": [ { "paragraphs": [ { "context": "...", "qas": [ { "question": "...", "answers": [...] } ] } ] } ] }
    For QG training, we mainly need context and question pairs.
    """
    # Assuming the dataset has some text columns. 
    # Let's look for CSV files in the downloaded path.
    csv_files = [f for f in os.listdir(input_path) if f.endswith('.csv')]
    if not csv_files:
        raise ValueError(f"No CSV files found in {input_path}")
    
    # Take the first CSV file for demonstration
    df = pd.read_csv(os.path.join(input_path, csv_files[0]))
    
    # Heuristic: Find a text-heavy column to use as context
    # If no obvious context, we'll combine columns
    text_cols = [col for col in df.columns if df[col].dtype == 'object']
    if not text_cols:
        raise ValueError("No text columns found in the dataset")
    
    squad_data = {"data": []}
    
    # For this demo, we'll create synthetic questions or just use context for EDA
    # Since the user asked for SQuAD format from Kaggle engineering texts:
    # We will treat each row as a context.
    
    paragraphs = []
    for idx, row in df.iterrows():
        context = " ".join([str(row[col]) for col in text_cols if pd.notna(row[col])])
        if len(context) < 50: # Skip very short texts
            continue
            
        # Simplified: one QA pair per context if we had questions.
        # Since we are training a QG model, we need (context, question) pairs.
        # If the dataset doesn't have questions, we might need a different dataset
        # or use the context to show we can process it.
        # Let's assume we use 'squad' format as a container for our corpus.
        
        paragraphs.append({
            "context": context,
            "qas": [] # Usually populated if we had ground truth questions
        })
        
        if len(paragraphs) >= 1000: # Limit for demo
            break
            
    squad_data["data"].append({"title": "Engineering Dataset", "paragraphs": paragraphs})
    
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(squad_data, f, indent=4)
    
    print(f"Processed data saved to {output_path}")

if __name__ == "__main__":
    # Example usage
    try:
        data_path = fetch_engineering_data()
        process_to_squad_format(data_path, "engineering_squad.json")
    except Exception as e:
        print(f"Error: {e}")
