CREATE TABLE IF NOT EXISTS comments { 
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, 
  author_name VARCHAR(100) NOT NULL, 
  rating TINYINT UNSIGNED NOT NULL,  
  body TEXT NOT NULL, 
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, 
  PRIMARY KEY (id) 
  KEY id_comment_creates_at (created_at, id), 
  CONSTRAINT chk_comments_rating CHECK (rating BETWEEN 1 AND 5 ) 
) ENGINE=InnoDB DEFAULT CHARTSET=utf8mb4 COLLATE=utf8mb_unicode_