<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <style>
    @page {
      margin: 0;
      size: A4 landscape;
    }
    body {
      margin: 0;
      padding: 0;
      font-family: 'DejaVu Sans', sans-serif;
      color: #0f172a;
    }
    .border-outer {
      position: fixed;
      top: 8mm;
      left: 8mm;
      right: 8mm;
      bottom: 8mm;
      border: 2.5mm solid #6cb8f7;
    }
    .border-inner {
      position: fixed;
      top: 12.5mm;
      left: 12.5mm;
      right: 12.5mm;
      bottom: 12.5mm;
      border: 0.5mm solid #cbd5e1;
    }
    .content-wrapper {
      position: fixed;
      top: 20mm;
      left: 24mm;
      right: 24mm;
      text-align: center;
    }
    .badge {
      display: inline-block;
      background-color: #e0f2fe;
      color: #0284c7;
      font-size: 9pt;
      font-weight: bold;
      padding: 4pt 14pt;
      border-radius: 12pt;
      letter-spacing: 1pt;
      text-transform: uppercase;
    }
    .title {
      font-size: 24pt;
      font-weight: bold;
      color: #0f172a;
      margin: 12pt 0 4pt 0;
      letter-spacing: 1.5pt;
      text-transform: uppercase;
    }
    .cert-number {
      font-size: 9.5pt;
      color: #64748b;
      margin-bottom: 16pt;
    }
    .subtitle {
      font-size: 10.5pt;
      color: #475569;
      margin-bottom: 6pt;
    }
    .student-name {
      font-size: 22pt;
      font-weight: bold;
      color: #0284c7;
      border-bottom: 1.5pt solid #6cb8f7;
      display: inline-block;
      padding: 0 24pt 4pt 24pt;
      margin-bottom: 6pt;
    }
    .student-nim {
      font-size: 10pt;
      font-weight: bold;
      color: #334155;
      margin-bottom: 16pt;
    }
    .description {
      font-size: 10.5pt;
      line-height: 1.6;
      color: #334155;
      width: 90%;
      margin: 0 auto 22pt auto;
    }
    .highlight {
      font-weight: bold;
      color: #0f172a;
    }
    .footer-table {
      width: 100%;
      border-collapse: collapse;
    }
    .footer-table td {
      width: 50%;
      text-align: center;
      vertical-align: bottom;
      font-size: 9.5pt;
      color: #475569;
    }
    .sign-space {
      height: 38pt;
    }
    .sign-name {
      font-weight: bold;
      color: #0f172a;
      text-decoration: underline;
    }
    .sign-nidn {
      font-size: 8.5pt;
      color: #64748b;
      margin-top: 2pt;
    }
  </style>
</head>
<body>
  <div class="border-outer"></div>
  <div class="border-inner"></div>

  <div class="content-wrapper">
    <div class="badge">Platform Informasi Magang Kampus • PROVIA</div>
    <div class="title">Sertifikat Kelulusan Magang</div>
    <div class="cert-number">Nomor: {{ $certificateNumber }}</div>

    <div class="subtitle">Diberikan dengan bangga kepada:</div>
    <div class="student-name">{{ $studentName }}</div>
    <div class="student-nim">NIM: {{ $nim }} • Program Studi {{ $prodi }}</div>

    <div class="description">
      Telah berhasil menyelesaikan seluruh rangkaian program praktik kerja magang sebagai
      <span class="highlight">{{ $posisi }}</span> di
      <span class="highlight">{{ $perusahaan }}</span> ({{ $lokasi }}),
      serta telah memenuhi seluruh persyaratan pelaporan dan validasi akademik dengan predikat
      <span class="highlight">SANGAT BAIK</span>.
    </div>

    <table class="footer-table">
      <tr>
        <td>
          Diterbitkan pada tanggal: {{ $issuedDate }}<br>
          Koordinator Program Magang PROVIA
          <div class="sign-space"></div>
          <div class="sign-name">Ketua Program Studi {{ $prodi }}</div>
          <div class="sign-nidn">Sistem Informasi Magang Terpadu</div>
        </td>
        <td>
          Disetujui & Disahkan Oleh,<br>
          Dosen Pembimbing Magang
          <div class="sign-space"></div>
          <div class="sign-name">{{ $approvedByDosenName }}</div>
          <div class="sign-nidn">NIDN: {{ $approvedByDosenNidn }}</div>
        </td>
      </tr>
    </table>
  </div>
</body>
</html>