<?php
// Router: Dashboard Web -> modul pada Server SI Tong Pintar (lihat README untuk pemetaan ke Component Diagram)
require __DIR__.'/core.php';
foreach(['autentikasi','pengelolaan_tong','digital_twin','monitoring','notifikasi'] as $m) require __DIR__.'/modules/'.$m.'.php';
$in=json_decode(file_get_contents('php://input'),true)?:[];
$rute=[
 'login'=>'validasiLogin','logout'=>'logout','me'=>'sesiSaya',                                   // Modul Autentikasi
 'config'=>'ambilAmbang','set_config'=>'aturAmbang','bin_save'=>'simpanTong','bin_delete'=>'hapusTong', // Modul Pengelolaan Tong
 'twin'=>'tampilanDigitalTwin',                                                                  // Modul Digital Twin
 'monitoring'=>'requestDataMonitoring','riwayat'=>'riwayatMonitoring','simulate'=>'simulasiSensor','sensor'=>'terimaDataSensor', // Modul Monitoring
 'tasks'=>'daftarNotifikasi','notify'=>'kirimNotifikasiManual','periksa'=>'kosongkanTong','done'=>'konfirmasiPengosongan', // Modul Notifikasi
];
$a=$_GET['a']??'';
if(!isset($rute[$a])) out(['error'=>'Aksi tidak dikenal'],404);
$rute[$a]($db,$in);
