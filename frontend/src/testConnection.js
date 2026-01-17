// Test direct depuis la console du navigateur
async function testBackendConnection() {
  console.log("🎯 Test de connexion au backend...");

  try {
    // Test 1: Vérifier que le backend répond
    const response = await fetch('http://localhost:8085/api/users');
    console.log("✅ Backend accessible!");
    console.log("Status:", response.status);
    console.log("URL:", response.url);

    // Test 2: Créer un utilisateur
    console.log("\n🎯 Test création utilisateur...");
    const createResponse = await fetch('http://localhost:8085/api/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fullName: "Test User Frontend",
        email: "frontend@test.com",
        phone: "+1234567890",
        password: "test123",
        role: "user"
      })
    });

    console.log("✅ Création utilisateur:", createResponse.status);
    const userData = await createResponse.json();
    console.log("Utilisateur créé:", userData);

    // Test 3: Récupérer tous les utilisateurs
    console.log("\n🎯 Test récupération utilisateurs...");
    const usersResponse = await fetch('http://localhost:8085/api/users');
    const users = await usersResponse.json();
    console.log("✅ Utilisateurs:", users);

  } catch (error) {
    console.error("❌ Erreur:", error);
    console.log("Vérifie que Spring Boot tourne sur http://localhost:8085");
  }
}

// Exécute le test
testBackendConnection();