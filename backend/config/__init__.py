import pymysql

# Use PyMySQL as the MySQLdb driver so Django works with MySQL on Windows,
# Linux, and serverless environments without requiring C build tools.
pymysql.version_info = (2, 2, 7, "final", 0)
pymysql.install_as_MySQLdb()
