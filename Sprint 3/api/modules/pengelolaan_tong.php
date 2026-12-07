<?php
// Modul Pengelolaan Tong  (use case admin: Mengelola Data Tong, Mengatur Ambang Batas)
function ambilAmbang($db,$in=[]){ need(); out(cfg($db)); }
function cfg($db){ $r=[]; foreach(q($db,'SELECT kunci,nilai FROM pengaturan')->fetchAll() as $x)$r[$x['kunci']]=(int)$x['nilai']; return $r+['batas_hampir_penuh'=>60,'batas_penuh'=>80,'notif_otomatis'=>1]; }
function aturAmbang($db,$in){
  need('admin'); $h=(int)($in['batas_hampir_penuh']??0); $p=(int)($in['batas_penuh']??0);
  if($h<1||$h>=$p||$p>100) out(['error'=>'Batas hampir penuh harus lebih kecil dari batas penuh (1-100)'],422);
  foreach(['batas_hampir_penuh'=>$h,'batas_penuh'=>$p,'notif_otomatis'=>empty($in['notif_otomatis'])?0:1] as $k=>$v) q($db,'REPLACE INTO pengaturan(kunci,nilai) VALUES(?,?)',[$k,$v]);
  $c=cfg($db); foreach(q($db,'SELECT id,level,menunggu_kosong FROM bins')->fetchAll() as $b) perbaruiDigitalTwin($db,$b['id'],(int)$b['level'],tentukanStatusTong((int)$b['level'],(int)$b['menunggu_kosong'],$c));
  out(['ok'=>1]);
}
function simpanTong($db,$in){ // tambah / ubah tong
  need('admin'); $n=trim($in['nama']??''); $px=(int)($in['px']??0); $py=(int)($in['py']??0); $t=(int)($in['tinggi_cm']??100);
  if($n===''||mb_strlen($n)>80) out(['error'=>'Nama tong wajib diisi (maks 80 karakter)'],422);
  if($px<0||$px>400||$py<0||$py>300) out(['error'=>'Posisi peta: X 0-400, Y 0-300'],422);
  if($t<20||$t>500) out(['error'=>'Tinggi tong 20-500 cm'],422);
  if(!empty($in['id'])) q($db,'UPDATE bins SET nama=?,px=?,py=?,tinggi_cm=? WHERE id=?',[$n,$px,$py,$t,(int)$in['id']]);
  else q($db,'INSERT INTO bins(nama,px,py,tinggi_cm,jarak_cm,level,status) VALUES(?,?,?,?,?,0,"normal")',[$n,$px,$py,$t,$t]);
  out(['ok'=>1]);
}
function hapusTong($db,$in){ // state diagram: hapusTong() hanya dari status Normal
  need('admin'); $id=(int)($in['id']??0); $b=q($db,'SELECT status FROM bins WHERE id=?',[$id])->fetch();
  if(!$b) out(['error'=>'Tong tidak ditemukan'],404);
  if($b['status']!=='normal') out(['error'=>'Tong hanya bisa dihapus saat status Normal'],409);
  q($db,'DELETE FROM bins WHERE id=?',[$id]); out(['ok'=>1]);
}
