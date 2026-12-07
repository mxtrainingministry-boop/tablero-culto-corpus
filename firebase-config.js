// 1) Pega aquí la configuración de tu app web de Firebase
//    (Consola de Firebase -> Configuración del proyecto -> Tus apps -> SDK setup and configuration -> Config).
// 2) Mientras apiKey diga "PEGAR_...", el tablero funciona en MODO LOCAL de prueba.
export const firebaseConfig = {
  apiKey: "AIzaSyCJlMW1Q3NiZBLWG_vuUxRrOXzws0jYERo",
  authDomain: "praises-corpus.firebaseapp.com",
  databaseURL: "https://praises-corpus-default-rtdb.firebaseio.com",
  projectId: "praises-corpus",
  storageBucket: "praises-corpus.firebasestorage.app",
  messagingSenderId: "33485732590",
  appId: "1:33485732590:web:07b644182ccb32020d51ff"
};

// Dominio de las cuentas por ministerio (pastoral@..., alabanza@..., liturgia@..., multimedia@..., redes@...).
// Debe coincidir con el de firestore.rules.
export const DOMINIO = "culto.corpus";