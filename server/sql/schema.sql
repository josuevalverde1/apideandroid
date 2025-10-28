-- Crea la BD (si quieres)
-- CREATE DATABASE IF NOT EXISTS diabetes CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE diabetes;

-- Usuarios
CREATE TABLE IF NOT EXISTS users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(120) UNIQUE,
  display_name VARCHAR(80),
  has_diabetes_type ENUM('T1','T2','GDM','Otro') DEFAULT 'T2',
  icr DOUBLE NULL,
  isf DOUBLE NULL,
  target_glucose_min INT DEFAULT 80,
  target_glucose_max INT DEFAULT 140,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Alimentos base (100 g)
CREATE TABLE IF NOT EXISTS foods (
  id INT PRIMARY KEY AUTO_INCREMENT,
  canonical_name VARCHAR(150) UNIQUE,
  data_source VARCHAR(40),  -- 'FDC', 'local'
  fdc_id VARCHAR(40) NULL,
  gi TINYINT NULL
);

CREATE TABLE IF NOT EXISTS nutrients (
  id INT PRIMARY KEY AUTO_INCREMENT,
  food_id INT,
  code VARCHAR(24),          -- ENERC_KCAL, CHOCDF, PROT, FAT, FIBTG, VITC, etc.
  amount_per_100g DOUBLE,
  unit VARCHAR(10) DEFAULT 'per100g',
  FOREIGN KEY (food_id) REFERENCES foods(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS food_aliases (
  id INT PRIMARY KEY AUTO_INCREMENT,
  food_id INT,
  alias VARCHAR(150),
  lang VARCHAR(5) DEFAULT 'es',
  FOREIGN KEY (food_id) REFERENCES foods(id) ON DELETE CASCADE
);

-- Registro de comidas
CREATE TABLE IF NOT EXISTS meals (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT,
  taken_at DATETIME,
  meal_type ENUM('desayuno','almuerzo','cena','snack') DEFAULT 'almuerzo',
  photo_url TEXT,
  notes TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS meal_items (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  meal_id BIGINT,
  food_id INT NULL,
  product_id BIGINT NULL,
  name_override VARCHAR(150) NULL,
  grams DOUBLE,
  carbs_g DOUBLE,
  protein_g DOUBLE,
  fat_g DOUBLE,
  fiber_g DOUBLE,
  gi TINYINT NULL,
  gl DOUBLE NULL,
  FOREIGN KEY (meal_id) REFERENCES meals(id),
  FOREIGN KEY (food_id) REFERENCES foods(id)
);

-- Glucemia asociada (opcional)
CREATE TABLE IF NOT EXISTS meal_glucose (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  meal_id BIGINT,
  when_label ENUM('pre','post2h') NOT NULL,
  mgdl INT NOT NULL,
  measured_at DATETIME,
  FOREIGN KEY (meal_id) REFERENCES meals(id) ON DELETE CASCADE
);

-- Insulina
CREATE TABLE IF NOT EXISTS insulin_logs (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT,
  meal_id BIGINT NULL,
  units DOUBLE NOT NULL,
  insulin_type ENUM('bolo','basal','correccion') DEFAULT 'bolo',
  given_at DATETIME,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (meal_id) REFERENCES meals(id)
);

-- Productos (código de barras)
CREATE TABLE IF NOT EXISTS products (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  ean VARCHAR(14) UNIQUE,
  name VARCHAR(200),
  brand VARCHAR(120),
  serving_g DOUBLE NULL,
  serving_kcal DOUBLE NULL
);

CREATE TABLE IF NOT EXISTS product_nutrients (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT,
  code VARCHAR(24),
  amount_per_100g DOUBLE,
  unit VARCHAR(16) DEFAULT 'per100g',
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Datos base mínimos (opcional)
INSERT IGNORE INTO foods (canonical_name, data_source, gi) VALUES
 ('arroz blanco, cocido', 'local', 73),
 ('pechuga de pollo, asada', 'local', NULL),
 ('ensalada mixta', 'local', 15),
 ('pasta, cocida', 'local', 49),
 ('pan blanco', 'local', 75);

INSERT IGNORE INTO nutrients (food_id, code, amount_per_100g) VALUES
 ((SELECT id FROM foods WHERE canonical_name='arroz blanco, cocido'),'CHOCDF',28),
 ((SELECT id FROM foods WHERE canonical_name='arroz blanco, cocido'),'PROT',2.7),
 ((SELECT id FROM foods WHERE canonical_name='arroz blanco, cocido'),'FAT',0.3),
 ((SELECT id FROM foods WHERE canonical_name='arroz blanco, cocido'),'FIBTG',0.4),
 ((SELECT id FROM foods WHERE canonical_name='pechuga de pollo, asada'),'PROT',31),
 ((SELECT id FROM foods WHERE canonical_name='pechuga de pollo, asada'),'FAT',3.6),
 ((SELECT id FROM foods WHERE canonical_name='ensalada mixta'),'CHOCDF',4),
 ((SELECT id FROM foods WHERE canonical_name='ensalada mixta'),'FIBTG',2);
