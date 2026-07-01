using UnityEngine;

public class BGMManager : MonoBehaviour
{
    // Membuat jalan pintas (Singleton) agar BGM bisa dipanggil dari scene mana pun
    public static BGMManager instance; 
    public AudioSource audioSource;

    void Awake()
    {
        // Mencegah audio menjadi ganda saat kembali dari scene AR ke Home
        if (instance == null)
        {
            instance = this;
            audioSource = GetComponent<AudioSource>();
            DontDestroyOnLoad(gameObject); // PERINTAH SAKTI: Jangan hancurkan objek ini saat pindah scene
        }
        else
        {
            // Jika sudah ada BGM yang nyala dari scene sebelumnya, hancurkan BGM yang baru mau muncul
            Destroy(gameObject); 
        }
    }
}