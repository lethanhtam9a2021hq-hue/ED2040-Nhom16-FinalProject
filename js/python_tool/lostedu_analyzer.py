
import csv
from collections import Counter


def analyze_listings(file_path):
    try:
        with open(file_path, "r", encoding="utf-8-sig", newline="") as file:
            reader = csv.DictReader(file)

            required_columns = ["type", "status", "location"]

            for column in required_columns:
                if column not in reader.fieldnames:
                    print("File thiếu cột:", column)
                    return

            rows = list(reader)

        if not rows:
            print("File CSV không có dữ liệu.")
            return

        total = len(rows)

        types = Counter(row["type"].strip().lower() for row in rows)
        statuses = Counter(row["status"].strip().lower() for row in rows)
        locations = Counter(
            row["location"].strip() or "Chưa xác định"
            for row in rows
        )

        print("\n===== THỐNG KÊ DỮ LIỆU LOSTEDU =====")
        print("Tổng số tin đăng:", total)

        print("\n1. Theo loại tin:")
        print("Tin báo mất:", types["lost"])
        print("Tin nhặt được:", types["found"])

        print("\n2. Theo trạng thái:")
        for status, count in statuses.items():
            print(status, ":", count)

        print("\n3. Theo địa điểm:")
        for location, count in locations.items():
            print(location, ":", count)

    except FileNotFoundError:
        print("Không tìm thấy file CSV.")
    except Exception as error:
        print("Có lỗi xảy ra:", error)


if __name__ == "__main__":
    file_path = input("Nhập đường dẫn file CSV: ")
    analyze_listings(file_path)
