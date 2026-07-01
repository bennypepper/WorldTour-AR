using UnityEngine;

public class ModelRotator : MonoBehaviour
{
    [Header("Pengaturan Rotasi")]
    public float kecepatanRotasi = 50f;
    public Vector3 sumbuRotasi = new Vector3(0, 0, 1);
    private bool sedangBerputar = false;

    [Header("Pengaturan Info Card")]
    public Sprite gambarInfoCard; 

    void Update()
    {
        // Mendeteksi klik mouse (laptop) atau sentuhan jari (Android)
        if (Input.GetMouseButtonDown(0) || (Input.touchCount > 0 && Input.GetTouch(0).phase == TouchPhase.Began))
        {
            Vector3 posisiSentuh = Input.mousePosition;
            if (Input.touchCount > 0)
            {
                posisiSentuh = Input.GetTouch(0).position;
            }

            if (Camera.main != null)
            {
                Ray ray = Camera.main.ScreenPointToRay(posisiSentuh);
                RaycastHit hit;

                // Jika sentuhan mengenai model ini...
                if (Physics.Raycast(ray, out hit))
                {
                    if (hit.collider.gameObject == gameObject)
                    {
                        // 1. Balikkan status putaran (mati jadi nyala, nyala jadi mati)
                        sedangBerputar = !sedangBerputar; 
                        
                        // 2. Atur Info Card berdasarkan status putaran
                        if (UIManager.Instance != null)
                        {
                            if (sedangBerputar)
                            {
                                // Jika mulai berputar -> Munculkan Info Card
                                if (gambarInfoCard != null)
                                {
                                    UIManager.Instance.TampilkanInfo(gambarInfoCard);
                                }
                            }
                            else
                            {
                                // Jika berhenti berputar -> Sembunyikan Info Card
                                UIManager.Instance.SembunyikanInfo();
                            }
                        }
                    }
                }
            }
        }

        // Mengeksekusi putaran secara terus-menerus jika statusnya nyala
        if (sedangBerputar)
        {
            transform.Rotate(sumbuRotasi * kecepatanRotasi * Time.deltaTime);
        }
    }
}