<?php
// Modul Autentikasi  (use case: Login | sequence: login() -> validasiLogin() -> hasil validasi)
function validasiLogin($db,$in){
  $u=q($db,'SELECT * FROM users WHERE username=?',[strtolower(trim($in['username']??''))])->fetch();
  if(!$u||!password_verify($in['password']??'',$u['password'])) out(['error'=>'Username atau password salah'],401); // activity: Login valid? Tidak -> pesan gagal
  session_regenerate_id(true);
  $_SESSION['u']=['id'=>(int)$u['id'],'nama'=>$u['nama'],'role'=>$u['role']];
  out($_SESSION['u']);
}
function logout($db,$in){ session_destroy(); out(['ok'=>1]); }
function sesiSaya($db,$in){ out(need()); }
