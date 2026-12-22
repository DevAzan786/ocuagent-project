#!/usr/bin/env python3
"""
APTOS 2019 Dataset Stratified Train / Validation / Test Splitter

This script splits the original APTOS 2019 `train.csv` (which contains 3,662 labeled images)
into Stratified Train, Validation, and Test subsets while preserving the class distribution
of the 5 Diabetic Retinopathy (DR) severity grades (0: No DR, 1: Mild, 2: Moderate, 3: Severe, 4: Proliferative).

Usage:
  # Run directly in the APTOS dataset directory:
  python split_aptos_dataset.py

  # Or specify custom path and ratios:
  python split_aptos_dataset.py --data_dir "D:/OcuAgent/Modeling/APTOS-2019" --train_ratio 0.70 --val_ratio 0.15 --test_ratio 0.15
"""

import os
import sys
import shutil
import argparse
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split

DIAGNOSIS_LABELS = {
    0: "0 - No DR",
    1: "1 - Mild DR",
    2: "2 - Moderate DR",
    3: "3 - Severe DR",
    4: "4 - Proliferative DR"
}

def parse_args():
    parser = argparse.ArgumentParser(description="Stratified Train/Val/Test Split for APTOS 2019")
    parser.add_argument("--data_dir", type=str, default=os.path.dirname(os.path.abspath(__file__)), help="Path to APTOS dataset root containing train.csv (default: this script directory)")
    parser.add_argument("--csv_file", type=str, default="train.csv", help="Filename of the original CSV")
    parser.add_argument("--train_ratio", type=float, default=0.70, help="Ratio for Training set (default: 0.70)")
    parser.add_argument("--val_ratio", type=float, default=0.15, help="Ratio for Validation set (default: 0.15)")
    parser.add_argument("--test_ratio", type=float, default=0.15, help="Ratio for Test set (default: 0.15)")
    parser.add_argument("--seed", type=int, default=42, help="Random seed for reproducibility")
    parser.add_argument("--organize_images", action="store_true", help="Copy images into separate train/, val/, and test/ subdirectories")
    return parser.parse_args()

def main():
    args = parse_args()
    
    total_ratio = args.train_ratio + args.val_ratio + args.test_ratio
    if not np.isclose(total_ratio, 1.0):
        print(f"❌ Error: Split ratios ({args.train_ratio}, {args.val_ratio}, {args.test_ratio}) must sum to 1.0 (Sum = {total_ratio:.2f})")
        sys.exit(1)
        
    csv_path = os.path.join(args.data_dir, args.csv_file)
    if not os.path.exists(csv_path):
        print(f"❌ Error: CSV file not found at: {csv_path}")
        sys.exit(1)
        
    print("=" * 65)
    print("      APTOS 2019 STRATIFIED TRAIN / VAL / TEST SPLITTER      ")
    print("=" * 65)
    print(f"Data Directory:  {os.path.abspath(args.data_dir)}")
    print(f"CSV Path:        {csv_path}")
    print(f"Target Ratios:   Train={args.train_ratio:.0%}, Val={args.val_ratio:.0%}, Test={args.test_ratio:.0%}")
    print(f"Random Seed:     {args.seed}\n")
    
    df = pd.read_csv(csv_path)
    print(f"Loaded {len(df)} entries from {args.csv_file}")
    
    # 1. Stratified Split into Train and Temp (Val + Test)
    temp_ratio = args.val_ratio + args.test_ratio
    df_train, df_temp = train_test_split(
        df,
        test_size=temp_ratio,
        stratify=df['diagnosis'],
        random_state=args.seed
    )
    
    # 2. Stratified Split of Temp into Val and Test
    relative_val_ratio = args.val_ratio / temp_ratio
    df_val, df_test = train_test_split(
        df_temp,
        test_size=(1.0 - relative_val_ratio),
        stratify=df_temp['diagnosis'],
        random_state=args.seed
    )
    
    print("\n--- Split Sizes ---")
    print(f"Train Set:      {len(df_train)} images ({len(df_train)/len(df):.2%})")
    print(f"Validation Set: {len(df_val)} images ({len(df_val)/len(df):.2%})")
    print(f"Test Set:       {len(df_test)} images ({len(df_test)/len(df):.2%})")
    
    # Class breakdown table
    print("\n--- Stratified Class Distribution Across Splits ---")
    dist_df = pd.DataFrame({
        "Grade": list(DIAGNOSIS_LABELS.values()),
        "Total Count": df['diagnosis'].value_counts().sort_index().values,
        "Train Count": df_train['diagnosis'].value_counts().sort_index().values,
        "Val Count": df_val['diagnosis'].value_counts().sort_index().values,
        "Test Count": df_test['diagnosis'].value_counts().sort_index().values,
        "Train %": (df_train['diagnosis'].value_counts().sort_index() / len(df_train) * 100).round(2).values,
        "Val %": (df_val['diagnosis'].value_counts().sort_index() / len(df_val) * 100).round(2).values,
        "Test %": (df_test['diagnosis'].value_counts().sort_index() / len(df_test) * 100).round(2).values,
    })
    print(dist_df.to_string(index=False))
    
    # Save CSV files
    train_csv = os.path.join(args.data_dir, "train_split.csv")
    val_csv = os.path.join(args.data_dir, "val_split.csv")
    test_csv = os.path.join(args.data_dir, "test_csv.csv") if False else os.path.join(args.data_dir, "test_split.csv")
    
    df_train.to_csv(train_csv, index=False)
    df_val.to_csv(val_csv, index=False)
    df_test.to_csv(test_csv, index=False)
    
    print("\n--- Generated CSV Files ---")
    print(f"✅ Saved: {train_csv}")
    print(f"✅ Saved: {val_csv}")
    print(f"✅ Saved: {test_csv}")
    
    # Optional image folder organization
    if args.organize_images:
        img_dir = os.path.join(args.data_dir, "train_images")
        if not os.path.exists(img_dir):
            print(f"⚠️ Warning: Image folder '{img_dir}' not found. Skipping image folder organization.")
        else:
            print("\n--- Organizing Image Files into Subfolders ---")
            for split_name, split_df in [("train", df_train), ("val", df_val), ("test", df_test)]:
                target_folder = os.path.join(args.data_dir, f"{split_name}_images")
                os.makedirs(target_folder, exist_ok=True)
                copied = 0
                for id_code in split_df['id_code']:
                    src_file = os.path.join(img_dir, f"{id_code}.png")
                    dst_file = os.path.join(target_folder, f"{id_code}.png")
                    if os.path.exists(src_file):
                        shutil.copy2(src_file, dst_file)
                        copied += 1
                print(f"  Copied {copied} images to: {target_folder}")

    print("\n=====================================================")
    print("        APTOS 2019 SPLIT COMPLETED SUCCESSFULLY       ")
    print("=====================================================")

if __name__ == "__main__":
    main()
