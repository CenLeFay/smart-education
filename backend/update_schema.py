
import pymysql

# Manual connection since we want to run raw SQL
DB_HOST = "localhost"
DB_PORT = 3307
DB_USER = "root"
DB_PASSWORD = "root"
DB_NAME = "smart_education"

def add_column():
    try:
        conn = pymysql.connect(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD,
            database=DB_NAME
        )
        cursor = conn.cursor()
        
        # Check if column exists
        cursor.execute("SELECT count(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = %s AND TABLE_NAME = 'enrollments' AND COLUMN_NAME = 'assessment_progress'", (DB_NAME,))
        exists = cursor.fetchone()[0]
        
        if not exists:
            print("Adding assessment_progress column...")
            cursor.execute("ALTER TABLE enrollments ADD COLUMN assessment_progress JSON NULL")
            conn.commit()
            print("Column added successfully.")
        else:
            print("Column already exists.")
            
        conn.close()
    except Exception as e:
        print(f"Error updating schema: {e}")

if __name__ == "__main__":
    add_column()
