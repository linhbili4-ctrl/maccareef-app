// =================================================================
// CAU HINH KET NOI FIREBASE CHO CA APP KHACH HANG & TRANG ADMIN
// Hay thay the dong apiKey bang dung apiKey trong Notepad cua ban!
// =================================================================
const firebaseConfig = {
  apiKey: "AIzaSyAK3y82ivER4bMK7VCHi7iPtVhQh9pr1d0",
  authDomain: "maccareefauto.firebaseapp.com",
  databaseURL: "https://maccareefauto-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "maccareefauto",
  storageBucket: "maccareefauto.firebasestorage.app",
  messagingSenderId: "388619034750",
  appId: "1:388619034750:web:8b2a13313511cdebda382f"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
const auth = firebase.auth();
const db = firebase.database();