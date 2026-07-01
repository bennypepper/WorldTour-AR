using UnityEngine;
using UnityEngine.UI;
using UnityEngine.SceneManagement; // Wajib untuk fungsi pindah scene

public class UIManager : MonoBehaviour
{
    public static UIManager Instance;
    public GameObject popupPanel;  
    public Image infoCardImage;    

    private void Awake() {
        Instance = this;
        // Pastikan popup mati saat game dimulai
        if(popupPanel != null) popupPanel.SetActive(false); 
    }

    public void TampilkanInfo(Sprite desainCard) {
        infoCardImage.sprite = desainCard; 
        popupPanel.SetActive(true);        
    }

    public void SembunyikanInfo() {
        popupPanel.SetActive(false);
    }

    // ==========================================
    // FUNGSI PINDAH SCENE DENGAN DELAY 0.3 DETIK
    // (Agar SFX Klik sempat berbunyi sampai selesai)
    // ==========================================

    public void MulaiAR()
    {
        Invoke("PindahKeAR", 0.3f); 
    }
    private void PindahKeAR() { SceneManager.LoadScene("AR_Screen"); }

    public void KeHome()
    {
        Invoke("PindahKeHome", 0.3f); 
    }
    private void PindahKeHome() { SceneManager.LoadScene("Home"); }

    public void AboutTeam()
    {
        Invoke("PindahKeTeam", 0.3f);
    }
    private void PindahKeTeam() { SceneManager.LoadScene("About_Team"); }

    public void Info()
    {
        Invoke("PindahKeInfo", 0.3f);
    }
    private void PindahKeInfo() { SceneManager.LoadScene("Info"); }

    public void Tips()
    {
        Invoke("PindahKeTips", 0.3f);
    }
    private void PindahKeTips() { SceneManager.LoadScene("Tips"); }
}