import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { err: null };
  }

  static getDerivedStateFromError(err) {
    return { err };
  }

  render() {
    if (!this.state.err) {
      return this.props.children;
    }

    const handleDownloadBackup = () => {
      try {
        const blob = new Blob(
          [localStorage.getItem("life_architecture_v3_data") || "{}"],
          { type: "application/json" }
        );
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "life-architecture-recovery.json";
        a.click();
      } catch {}
    };

    const handleResetData = () => {
      try {
        localStorage.removeItem("life_architecture_v3_data");
      } catch {}
      window.location.reload();
    };

    return (
      <div
        style={{
          maxWidth: 520,
          margin: "12vh auto",
          padding: 28,
          fontFamily: "system-ui",
          textAlign: "center",
        }}
      >
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>
          Terjadi kendala saat menampilkan halaman
        </h1>
        <p style={{ fontSize: 13, color: "#64748b", margin: "12px 0 20px" }}>
          Data Anda belum dihapus. Unduh cadangan dulu, lalu muat ulang. Reset
          hanya jika halaman tetap gagal.
        </p>
        <div
          style={{
            display: "flex",
            gap: 8,
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={handleDownloadBackup}
            style={{
              padding: "10px 16px",
              borderRadius: 10,
              border: "1px solid #cbd5e1",
              fontWeight: 700,
            }}
          >
            Unduh Cadangan
          </button>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: "10px 16px",
              borderRadius: 10,
              background: "#4f46e5",
              color: "#fff",
              border: 0,
              fontWeight: 700,
            }}
          >
            Muat Ulang
          </button>
          <button
            onClick={handleResetData}
            style={{
              padding: "10px 16px",
              borderRadius: 10,
              border: "1px solid #fca5a5",
              color: "#b91c1c",
              fontWeight: 700,
            }}
          >
            Reset Data
          </button>
        </div>
      </div>
    );
  }
}