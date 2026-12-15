
import csv
from collections import Counter


def analyze_listings(file_path):
    try:
        with open(file_path, "r", encoding="utf-8-sig", newline="") as file:
            reader = csv.DictReader(file)

            required_columns = ["type", "status", "location"]

            # Kiem tra file co tieu de hay khong
            if not reader.fieldnames:
                print("File CSV khong co du lieu.")
                return

            # Kiem tra cac cot bat buoc
            for column in required_columns:
                if column not in reader.fieldnames:
                    print("File thieu cot:", column)
                    return

            rows = list(reader)

        if not rows:
            print("File CSV khong co du lieu.")
            return

        total = len(rows)

        types = Counter(row["type"].strip().lower() for row in rows)
        statuses = Counter(row["status"].strip().lower() for row in rows)
        locations = Counter(
            row["location"].strip() or "Chua xac dinh"
            for row in rows
        )

        print("\n===== THONG KE DU LIEU LOSTEDU =====")
        print("Tong so tin dang:", total)

        print("\n1. Theo loai tin:")
        print("Tin bao mat:", types["lost"])
        print("Tin nhat duoc:", types["found"])

        print("\n2. Theo trang thai:")
        for status, count in statuses.items():
            print(status, ":", count)

        print("\n3. Theo dia diem:")
        for location, count in locations.items():
            print(location, ":", count)

    except FileNotFoundError:
        print("Khong tim thay file CSV.")
    except Exception as error:
        print("Co loi xay ra:", error)


if __name__ == "__main__":
    file_path = input("Nhap duong dan file CSV: ")
    analyze_listings(file_path)

