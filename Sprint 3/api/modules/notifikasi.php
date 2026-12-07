<?php
// Modul Notifikasi  (state Penuh / kirimNotifikasi(); Petugas: kosongkanTong() -> konfirmasiPengosongan())
function notifikasiAktif($db,$id){ return q($db,'SELECT id FROM notifications WHERE bin_id=? AND status<>"selesai"',[$id])->fetch(); }
function kirimNotifikasi($db,$id,$level,$pengirim=null){ // pengirim null = sistem
  if(notifikasiAktif($db,$id)) return false;
  q($db,'INSERT INTO notifications(bin_id,level,dikirim_oleh) VALUES(?,?,?)',[$id,$level,$pengirim]); return true;
}
function kirimNotifikasiManual($db,$in){ // admin memberi notifikasi ke petugas (hanya tong berstatus Penuh)
  $u=need('admin'); $n=0;
  $rows=!empty($in['all'])?q($db,'SELECT * FROM bins WHERE status="penuh"')->fetchAll():q($db,'SELECT * FROM bins WHERE id=? AND status="penuh"',[(int)($in['bin_id']??0)])->fetchAll();
  foreach($rows as $b) if(kirimNotifikasi($db,$b['id'],$b['level'],$u['id'])) $n++;
  out(['terkirim'=>$n]);
}
function daftarNotifikasi($db,$in=[]){ // use case: Melihat Notifikasi
  need(); out(q($db,'SELECT n.*,b.nama AS bin_nama,b.level AS level_now,COALESCE(u.nama,"Sistem") AS pengirim,d.nama AS penyelesai FROM notifications n JOIN bins b ON b.id=n.bin_id LEFT JOIN users u ON u.id=n.dikirim_oleh LEFT JOIN users d ON d.id=n.diselesaikan_oleh ORDER BY n.id DESC LIMIT 40')->fetchAll());
}
function kosongkanTong($db,$in){ // petugas memeriksa tong: Penuh -> Menunggu Pengosongan
  need('petugas'); $n=q($db,'SELECT * FROM notifications WHERE id=? AND status="menunggu"',[(int)($in['id']??0)])->fetch();
  if(!$n) out(['error'=>'Tugas tidak ditemukan'],404);
  q($db,'UPDATE notifications SET status="diperiksa",diperiksa_pada=NOW() WHERE id=?',[$n['id']]);
  q($db,'UPDATE bins SET menunggu_kosong=1 WHERE id=?',[$n['bin_id']]);
  $b=q($db,'SELECT * FROM bins WHERE id=?',[$n['bin_id']])->fetch();
  perbaruiDigitalTwin($db,$b['id'],(int)$b['level'],'menunggu_pengosongan'); simpanDataMonitoring($db,$b['id'],$b['jarak_cm'],$b['level'],'menunggu_pengosongan',$b['gas'],$b['suhu'],true);
  out(['ok'=>1]);
}
function konfirmasiPengosongan($db,$in){ // Menunggu Pengosongan -> Normal
  $u=need('petugas'); $n=q($db,'SELECT * FROM notifications WHERE id=? AND status="diperiksa"',[(int)($in['id']??0)])->fetch();
  if(!$n) out(['error'=>'Periksa tong terlebih dahulu'],404);
  q($db,'UPDATE notifications SET status="selesai",selesai=NOW(),diselesaikan_oleh=? WHERE id=?',[$u['id'],$n['id']]);
  q($db,'UPDATE bins SET jarak_cm=tinggi_cm,gas=20,menunggu_kosong=0 WHERE id=?',[$n['bin_id']]);
  $b=q($db,'SELECT * FROM bins WHERE id=?',[$n['bin_id']])->fetch();
  perbaruiDigitalTwin($db,$b['id'],0,'normal'); simpanDataMonitoring($db,$b['id'],$b['jarak_cm'],0,'normal',20,$b['suhu'],true);
  out(['ok'=>1]);
}
