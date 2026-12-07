<?php
// Inti server: koneksi Database + fungsi bantu. (Component: Server SI Tong Pintar -> Database)
require __DIR__.'/config.php';
session_start();
header('Content-Type: application/json; charset=utf-8');
try{ $db=new PDO('mysql:host='.DB_HOST.';dbname='.DB_NAME.';charset=utf8mb4',DB_USER,DB_PASS,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]); }
catch(Exception $e){ http_response_code(500); exit(json_encode(['error'=>'Database tidak terhubung. Cek api/config.php dan import database.sql'])); }
function out($d,$c=200){http_response_code($c);echo json_encode($d);exit;}
function need($role=null){ if(empty($_SESSION['u'])) out(['error'=>'Belum login'],401); if($role&&$_SESSION['u']['role']!==$role) out(['error'=>'Akses ditolak'],403); return $_SESSION['u']; }
function q($db,$sql,$p=[]){$s=$db->prepare($sql);$s->execute($p);return $s;}
