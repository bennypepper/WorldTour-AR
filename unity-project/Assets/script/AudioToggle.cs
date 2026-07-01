using UnityEngine;
using UnityEngine.UI;

public class AudioToggle : MonoBehaviour
{
    [Header("Pengaturan Ikon")]
    public Image iconButton;
    public Sprite iconNyala;
    public Sprite iconMati;

    private bool isAudioPlaying;

    void Start()
    {
        // Cek secara otomatis apakah musik sedang nyala atau mati dari BGMManager
        if (BGMManager.instance != null && BGMManager.instance.audioSource != null)
        {
            isAudioPlaying = BGMManager.instance.audioSource.isPlaying;
        }
        UpdateIcon();
    }

    public void TekanTombolAudio()
    {
        if (BGMManager.instance == null) return; // Cegah error jika BGM belum terbaca

        isAudioPlaying = !isAudioPlaying;

        if (isAudioPlaying)
        {
            BGMManager.instance.audioSource.Play();
        }
        else
        {
            BGMManager.instance.audioSource.Pause();
        }

        UpdateIcon(); // Ganti gambarnya
    }

    private void UpdateIcon()
    {
        if (isAudioPlaying)
        {
            iconButton.sprite = iconNyala;
        }
        else
        {
            iconButton.sprite = iconMati;
        }
    }
}