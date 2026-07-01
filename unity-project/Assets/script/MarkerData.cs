using UnityEngine;
using Lean.Touch;

public class MarkerData : MonoBehaviour
{
    public Sprite desainInfoCard;
    private bool isInfoMuncul = false;

    private void OnEnable()
    {
        LeanTouch.OnFingerTap += HandleFingerTap;
    }

    private void OnDisable()
    {
        LeanTouch.OnFingerTap -= HandleFingerTap;
        
        if (isInfoMuncul) {
            isInfoMuncul = false;
            UIManager.Instance?.SembunyikanInfo();
        }
    }

    private void HandleFingerTap(LeanFinger finger)
    {
        // Abaikan tap di atas UI (misalnya tombol close popup)
        if (finger.IsOverGui) return;

        if (Camera.main == null) return;

        Ray ray = Camera.main.ScreenPointToRay(finger.ScreenPosition);
        RaycastHit hit;

        if (Physics.Raycast(ray, out hit))
        {
            if (hit.collider.gameObject == this.gameObject)
            {
                isInfoMuncul = !isInfoMuncul;

                if (isInfoMuncul)
                    UIManager.Instance.TampilkanInfo(desainInfoCard);
                else
                    UIManager.Instance.SembunyikanInfo();
            }
        }
    }
}