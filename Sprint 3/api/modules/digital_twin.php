<?php
// Modul Digital Twin  (component: menerima "status tong" dari Modul Monitoring, menyajikan "tampilan Digital Twin" ke Dashboard)
function perbaruiDigitalTwin($db,$id,$level,$status){ // entry / perbaruiDigitalTwin() pada setiap state
  q($db,'UPDATE bins SET level=?,status=? WHERE id=?',[$level,$status,$id]);
}
function tampilanDigitalTwin($db,$in=[]){ // model twin tiap tong: posisi, ukuran, isi, status
  need(); out(q($db,'SELECT id,nama,px,py,tinggi_cm,level,status FROM bins ORDER BY id')->fetchAll());
}
