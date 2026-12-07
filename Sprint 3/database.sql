CREATE DATABASE IF NOT EXISTS sitong_pintar CHARACTER SET utf8mb4;
USE sitong_pintar;
DROP TABLE IF EXISTS sensor_logs, notifications, bins, pengaturan, users;
CREATE TABLE users(id INT AUTO_INCREMENT PRIMARY KEY, username VARCHAR(40) UNIQUE NOT NULL, password VARCHAR(100) NOT NULL, nama VARCHAR(80) NOT NULL, role ENUM('admin','petugas') NOT NULL);
CREATE TABLE pengaturan(kunci VARCHAR(40) PRIMARY KEY, nilai INT NOT NULL);
CREATE TABLE bins(id INT AUTO_INCREMENT PRIMARY KEY, nama VARCHAR(80) NOT NULL, px INT NOT NULL, py INT NOT NULL, tinggi_cm INT NOT NULL DEFAULT 100, jarak_cm INT NOT NULL DEFAULT 100, level TINYINT NOT NULL DEFAULT 0, status VARCHAR(30) NOT NULL DEFAULT 'normal', gas SMALLINT NOT NULL DEFAULT 20, suhu TINYINT NOT NULL DEFAULT 28, baterai TINYINT NOT NULL DEFAULT 100, menunggu_kosong TINYINT NOT NULL DEFAULT 0, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP);
CREATE TABLE notifications(id INT AUTO_INCREMENT PRIMARY KEY, bin_id INT NOT NULL, level TINYINT NOT NULL, dikirim_oleh INT NULL, status ENUM('menunggu','diperiksa','selesai') DEFAULT 'menunggu', dibuat DATETIME DEFAULT CURRENT_TIMESTAMP, diperiksa_pada DATETIME NULL, selesai DATETIME NULL, diselesaikan_oleh INT NULL, FOREIGN KEY(bin_id) REFERENCES bins(id) ON DELETE CASCADE);
CREATE TABLE sensor_logs(id BIGINT AUTO_INCREMENT PRIMARY KEY, bin_id INT NOT NULL, jarak_cm INT, level TINYINT, status VARCHAR(30), gas SMALLINT, suhu TINYINT, dibuat DATETIME DEFAULT CURRENT_TIMESTAMP, INDEX(bin_id,dibuat), FOREIGN KEY(bin_id) REFERENCES bins(id) ON DELETE CASCADE);
INSERT INTO users(username,password,nama,role) VALUES('admin','$2b$12$n1hVUIKfgGAU0Fhxwp9qZeVyKCTp/.JRCwGr5/nfnWmyXl7nE9zqC','Admin FST','admin'),('petugas','$2b$12$CN1Ji2eV1pXmbyUiiDDHb.34DcqzNNS7oFtjhDM4jJfRbFMZhtGZm','Petugas Kebersihan','petugas');
INSERT INTO pengaturan VALUES('batas_hampir_penuh',60),('batas_penuh',80),('notif_otomatis',1);
INSERT INTO bins(nama,px,py,jarak_cm,level,status,gas,suhu,baterai) VALUES
('Gerbang Utama',40,250,65,35,'normal',25,29,92),('Gedung Dekanat FST',110,70,38,62,'hampir_penuh',32,28,88),('Lab Komputer',230,60,80,20,'normal',22,28,95),('Perpustakaan',330,120,15,85,'penuh',45,30,80),
('Kantin Sains',90,180,9,91,'penuh',52,31,76),('Masjid Kampus',250,190,52,48,'normal',28,29,90),('Parkiran',340,240,85,15,'normal',21,30,97),('Taman Galaksi',170,130,45,55,'normal',30,28,85);
