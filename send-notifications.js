const admin = require("firebase-admin");

const serviceAccount = JSON.parse(
  process.env.FIREBASE_SERVICE_ACCOUNT
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

async function main() {
  console.log("SCHOOL HUB: сервер запущен");

  const db = admin.firestore();

  const devices = await db.collection("devices").get();

  console.log("Найдено устройств:", devices.size);

  for (const doc of devices.docs) {
    const token = doc.data().token;

    if (!token) continue;

    await admin.messaging().send({
      token,
      notification: {
        title: "SCHOOL HUB",
        body: "Проверка фоновых уведомлений!"
      }
    });

    console.log("Уведомление отправлено");
  }
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
