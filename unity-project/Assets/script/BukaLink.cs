using UnityEngine;

public class BukaLink : MonoBehaviour
{
    [Header("Masukkan Link LinkedIn di Bawah Ini")]
    public string urlTujuan = "https://www.linkedin.com/in/username";

    // Fungsi ini akan dipanggil saat area profil diklik
    public void KlikBukaProfil()
    {
        // Memeriksa apakah URL tidak kosong
        if (!string.IsNullOrEmpty(urlTujuan))
        {
            Application.OpenURL(urlTujuan);
        }
        else
        {
            Debug.LogWarning("URL LinkedIn belum diisi!");
        }
    }
}