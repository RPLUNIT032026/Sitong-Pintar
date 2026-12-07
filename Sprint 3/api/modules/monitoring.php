<?php
// Modul Monitoring  (Sensor -> data jarak -> hitungPersentase -> tentukanStatusTong -> simpanDataMonitoring -> Digital Twin & Notifikasi)
function hitungPersentase($tinggi,$jarak){ $tinggi=max(1,(int)$tinggi); $jarak=max(0,min($tinggi,(int)$jarak)); return (int)round(($tinggi-$jarak)/$tinggi*100); }
function tentukanStatusTong($lv,$kosong,$c){ // state: Normal -> Hampir Penuh -> Penuh -> Menunggu Pengosongan
  if($kosong) return 'menunggu_pengosongan'; if($lv>=$c['batas_penuh']) return 'penuh'; if($lv>=$c['batas_hampir_penuh']) return 'hampir_penuh'; return 'normal';
}
function simpanDataMonitoring($db,$id,$jarak,$lv,$st,$gas,$suhu,$paksa=false){ // simpan ke riwayat bila status/isi berubah berarti
  $l=q($db,'SELECT level,status FROM sensor_logs WHERE bin_id=? ORDER BY id DESC LIMIT 1',[$id])->fetch();
  if($paksa||!$l||$l['status']!==$st||abs((int)$l['level']-$lv)>=5) q($db,'INSERT INTO sensor_logs(bin_id,jarak_cm,level,status,gas,suhu) VALUES(?,?,?,?,?,?)',[$id,$jarak,$lv,$st,$gas,$suhu]);
}
function prosesDataSensor($db,$id,$jarak,$gas=null,$suhu=null,$bat=null){
  $b=q($db,'SELECT * FROM bins WHERE id=?',[$id])->fetch(); if(!$b) return null;
  $jarak=max(0,min((int)$b['tinggi_cm'],(int)$jarak)); $lv=hitungPersentase($b['tinggi_cm'],$jarak);
  $gas=$gas===null?(int)$b['gas']:(int)$gas; $suhu=$suhu===null?(int)$b['suhu']:(int)$suhu; $bat=$bat===null?(int)$b['baterai']:(int)$bat;
  q($db,'UPDATE bins SET jarak_cm=?,gas=?,suhu=?,baterai=? WHERE id=?',[$jarak,$gas,$suhu,$bat,$id]);
  $c=cfg($db); $st=tentukanStatusTong($lv,(int)$b['menunggu_kosong'],$c);
  perbaruiDigitalTwin($db,$id,$lv,$st);                       // -> Modul Digital Twin (status tong)
  simpanDataMonitoring($db,$id,$jarak,$lv,$st,$gas,$suhu);    // -> Database
  if($st==='penuh'&&$c['notif_otomatis']) kirimNotifikasi($db,$id,$lv,null); // -> Modul Notifikasi (tong penuh)
  return ['level'=>$lv,'status'=>$st];
}
function terimaDataSensor($db,$in){ // use case sensor: Mengirim Data Sensor. Header X-API-KEY. Balasan = konfirmasi data
  if(($_SERVER['HTTP_X_API_KEY']??'')!==SENSOR_KEY) out(['error'=>'Kunci sensor salah'],403);
  $r=prosesDataSensor($db,(int)($in['bin_id']??0),(int)($in['jarak']??0),$in['gas']??null,$in['suhu']??null,$in['baterai']??null);
  if(!$r) out(['error'=>'bin_id tidak ditemukan'],404);
  out(['konfirmasi'=>'data diterima']+$r);
}
function requestDataMonitoring($db,$in=[]){ // sequence: requestDataMonitoring() -> hasil monitoring
  need(); out(q($db,'SELECT b.id,b.jarak_cm,b.level,b.status,b.gas,b.suhu,b.baterai,b.menunggu_kosong,(SELECT n.id FROM notifications n WHERE n.bin_id=b.id AND n.status<>"selesai" LIMIT 1) AS pending FROM bins b ORDER BY b.id')->fetchAll());
}
function riwayatMonitoring($db,$in=[]){ // use case admin: Melihat Riwayat Monitoring
  need('admin'); $id=(int)($_GET['bin_id']??0);
  out(q($db,'SELECT l.*,b.nama AS bin_nama FROM sensor_logs l JOIN bins b ON b.id=l.bin_id '.($id?'WHERE l.bin_id='.$id.' ':'').'ORDER BY l.id DESC LIMIT 100')->fetchAll());
}
function simulasiSensor($db,$in=[]){ // pengganti sensor fisik untuk demo
  need('admin');
  foreach(q($db,'SELECT * FROM bins WHERE menunggu_kosong=0')->fetchAll() as $b){ $lv=min(100,(int)$b['level']+random_int(0,3)); prosesDataSensor($db,$b['id'],$b['tinggi_cm']-(int)round($b['tinggi_cm']*$lv/100),max(15,min(90,(int)$b['gas']+random_int(-2,4))),max(25,min(36,(int)$b['suhu']+random_int(-1,1)))); }
  out(['ok'=>1]);
}
