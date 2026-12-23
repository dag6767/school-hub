
const firebaseConfig = {
  apiKey: "AIzaSyB1Hv8AlspwSF3W1JGcDsig1C6D6YwCyh7c",
  authDomain: "school-hub-9.firebaseapp.com",
  projectId: "school-hub-9",
  storageBucket: "school-hub-9.firebasestorage.app",
  messagingSenderId: "465724600909",
  appId: "1:465724600909:web:a67b6c205589db854ea204"
};

const SCHOOL_HUB_VAPID =
  "BDzk8Aw6GBfJB3-cK1uY51AdSbs7mgUmcCtEGumObUSAWijN-QUIo_nUSg8QDjgc0CfGSOVtSZBscn9D-f8HxCQ";

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

window.enableNotifications = async function () {
  const status = document.getElementById("notifyStatus");

  try {
    if (!("Notification" in window)) {
      throw new Error("Браузер не поддерживает уведомления");
    }

    if (!window.isSecureContext) {
      throw new Error("Нужен защищённый HTTPS-сайт");
    }

    const permission = await Notification.requestPermission();

    if (permission !== "granted") {
      throw new Error("Разрешение на уведомления не получено");
    }

    if (!("serviceWorker" in navigator)) {
      throw new Error("Service Worker не поддерживается");
    }

    status.textContent = "Подключаем Firebase...";

    const registration = await navigator.serviceWorker.ready;

    const auth = firebase.auth();

    if (!auth.currentUser) {
      await auth.signInAnonymously();
    }

    const messaging = firebase.messaging();

    const token = await messaging.getToken({
      vapidKey: SCHOOL_HUB_VAPID,
      serviceWorkerRegistration: registration
    });

    if (!token) {
      throw new Error("Firebase не выдал Push-токен");
    }

    const uid = auth.currentUser.uid;

    await firebase.firestore()
      .collection("users")
      .doc(uid)
      .collection("tokens")
      .doc(token)
      .set({
        token: token,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        platform: "web"
      }, { merge: true });

    localStorage.setItem("schoolHubNotificationsV1", "on");
    notificationsEnabled = true;

    status.textContent =
      "Устройство зарегистрировано в Firebase. Ожидается настройка отправителя.";

    updateNotificationStatus();

  } catch (error) {
    console.error("Firebase Push:", error);
    status.textContent = "Ошибка: " + error.message;
    alert("Не удалось подключить уведомления: " + error.message);
  }
};
