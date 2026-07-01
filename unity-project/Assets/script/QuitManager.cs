using UnityEngine;

public class QuitManager : MonoBehaviour
{
    [Header("UI Pop-up Keluar")]
    public GameObject panelKeluar; // Masukkan PanelKeluar ke sini

    void Update()
    {
        // Mendeteksi jika pengguna menekan tombol "Back" fisik di HP Android
        if (Input.GetKeyDown(KeyCode.Escape))
        {
            // Jika panel belum aktif, maka aktifkan (munculkan pop-up)
            if (!panelKeluar.activeSelf)
            {
                MunculkanPopUp();
            }
            // Jika panel sudah aktif dan user menekan back lagi, sembunyikan panelnya
            else
            {
                BatalKeluar();
            }
        }
    }

    // --- FUNGSI UNTUK DIPANGGIL OLEH TOMBOL VISUAL DI LAYAR ---
    public void MunculkanPopUp()
    {
        panelKeluar.SetActive(true); // Menampilkan pop-up
    }

    // --- FUNGSI UNTUK TOMBOL "YA / LEAVE" DI DALAM POP-UP ---
    public void KeluarAplikasi()
    {
        Debug.Log("Aplikasi Ditutup"); // Hanya terlihat di log editor
        Application.Quit(); // Menutup aplikasi secara nyata di Android
    }

    // --- FUNGSI UNTUK TOMBOL "TIDAK / STAY" DI DALAM POP-UP ---
    public void BatalKeluar()
    {
        panelKeluar.SetActive(false); // Menyembunyikan pop-up kembali
    }
}