import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { MapPin, Clock, Shield, ArrowRight, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface HomePageProps {
  onNavigateToSection: (section: string) => void;
}

export function HomePage({ onNavigateToSection }: HomePageProps) {
  const navigate = useNavigate();

  const features = [
    {
      title: "Suivi en Temps Réel",
      description: "Suivez la disponibilité des places de parking en temps réel avec des mises à jour en direct.",
      icon: MapPin,
    },
    {
      title: "Réservation & Paiement en Ligne",
      description: "Réservez votre place à l'avance et payez en toute sécurité via Mobile Money ou Carte Bancaire.",
      icon: Clock,
    },
    {
      title: "Contrôle d'Accès Automatisé",
      description: "Accès intelligent avec barrières automatiques et reconnaissance de plaque d'immatriculation.",
      icon: Shield,
    },
  ];

  const pricingPlans = [
    {
      name: "Free Trial",
      price: "$0",
      period: "14 days",
      features: [
        "Up to 10 parking spots",
        "Basic reporting",
        "Email support",
        "Mobile app access",
      ],
    },
    {
      name: "Basic",
      price: "$49",
      period: "per month",
      features: [
        "Up to 50 parking spots",
        "Advanced reporting",
        "Priority support",
        "Mobile app access",
        "Payment integration",
        "Custom branding",
      ],
      popular: true,
    },
    {
      name: "Enterprise",
      price: "$199",
      period: "per month",
      features: [
        "Unlimited parking spots",
        "Advanced analytics",
        "24/7 dedicated support",
        "Mobile app access",
        "Payment integration",
        "Custom branding",
        "API access",
        "Multi-location support",
      ],
    },
  ];

  // Fonction pour gérer la navigation
  const handleNavigate = (page: string) => {
    navigate(page);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl mb-6" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
                Gestion de Parking Intelligente
              </h1>
              <p className="text-xl text-muted-foreground mb-8">
                Contrôlez, surveillez et optimisez vos espaces de stationnement en temps réel.
              </p>
              <div className="flex gap-4">
                <Button
                  size="lg"
                  className="bg-primary hover:bg-primary/90"
                  onClick={() => handleNavigate("/register")}
                >
                  Commencer
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => handleNavigate("/parking-map")}
                >
                  Voir les Places
                </Button>
              </div>
            </div>
            <div className="relative h-96 rounded-xl overflow-hidden shadow-2xl">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1656644177899-a83d045640e9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYXJraW5nJTIwbG90JTIwYWVyaWFsJTIwdmlld3xlbnwxfHx8fDE3NjMzNjI4NTl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Parking lot aerial view"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl mb-4" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
              Fonctionnalités Clés
            </h2>
            <p className="text-xl text-muted-foreground">
              Tout ce dont vous avez besoin pour gérer votre parking efficacement
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="border-2 hover:border-primary transition-all hover:shadow-lg">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-xl mb-2" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl mb-4" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
              About ParkWise
            </h2>
            <p className="text-xl text-muted-foreground">Revolutionizing parking management</p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="max-w-4xl mx-auto">
                <h3 className="text-3xl mb-6" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                  Notre Mission : L'Innovation au Service de la Mobilité
                </h3>

                <div className="space-y-6">
                  <p className="text-lg text-muted-foreground">
                    ParkWise est né d'une ambition forte au cœur de l'excellence académique : transformer la gestion urbaine par la technologie.
                    Développé comme un projet phare au sein de l'<strong>École Nationale Supérieure Polytechnique de Yaoundé (ENSPY)</strong>,
                    ce système est le résultat d'une recherche approfondie visant à résoudre les problématiques complexes de stationnement
                    auxquelles sont confrontées nos villes modernes.
                  </p>

                  <p className="text-lg text-muted-foreground">
                    Notre solution se distingue par son approche radicalement innovante de l'<strong>automatisation de parking</strong>.
                    Grâce à l'intégration de capteurs intelligents et d'une interface de contrôle centralisée, nous permettons aux gestionnaires
                    de visualiser en <strong>temps réel l'occupation de chaque place</strong>. Cette précision chirurgicale élimine le gaspillage
                    d'espace, optimise les revenus des opérateurs et fluidifie considérablement la circulation aux abords des zones de stationnement.
                  </p>

                  <p className="text-lg text-muted-foreground">
                    Au-delà de la gestion technique, ParkWise place l'utilisateur final au centre de son écosystème. Nous avons intégré
                    une fonctionnalité de <strong>réservation à distance</strong>, permettant aux conducteurs de garantir leur place
                    avant même leur arrivée. En combinant cette flexibilité avec un design intuitif, nous créons une expérience sans
                    friction qui réduit le stress, économise du carburant et redéfinit les standards de la gestion de parking intelligente.
                  </p>

                  <p className="text-lg text-muted-foreground">
                    En unissant rigueur académique et innovation logicielle, ParkWise s'engage à fournir des outils qui non seulement
                    réduisent les coûts opérationnels, mais participent activement à la construction des villes intelligentes de demain.
                  </p>
                </div>
              </div>
            </div>
            <div className="relative h-80 rounded-xl overflow-hidden shadow-xl">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1549399542-7e3f8b79c341?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
                alt="About ParkWise"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Parking Availability Preview - REPLACED BY REAL DATA OR LINK */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-12">
            <h2 className="text-4xl mb-4" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
              Disponibilité en Temps Réel
            </h2>
            <p className="text-xl text-muted-foreground">Consultez le statut des places avant de venir</p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="space-y-4 text-left">
                <h3 className="text-2xl font-bold text-primary">Trouvez votre place instantanément</h3>
                <p className="text-gray-600">
                  Ne perdez plus de temps à chercher une place. Notre carte interactive vous montre exactement où vous garer.
                </p>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-green-500"></span>
                    <span>Vert : Place Libre</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-red-500"></span>
                    <span>Rouge : Occupé</span>
                  </div>
                </div>
                <div className="pt-4">
                  <Button onClick={() => handleNavigate("/parking-map")} size="lg" className="w-full md:w-auto">
                    Voir la carte en direct <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="relative h-64 bg-gray-100 rounded-xl overflow-hidden group cursor-pointer" onClick={() => handleNavigate("/parking-map")}>
                <div className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&q=80&w=600")' }}></div>
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center group-hover:bg-black/40 transition-colors">
                  <div className="bg-white/90 backdrop-blur px-6 py-3 rounded-full font-bold text-lg shadow-lg">
                    Explorer le Parking
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl mb-4" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
              Tarifs
            </h2>
            <p className="text-xl text-muted-foreground">Des prix adaptés à tous les besoins</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-2 hover:border-primary transition-all hover:shadow-lg">
              <CardContent className="p-8">
                <h3 className="text-2xl mb-2" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>Standard</h3>
                <div className="mb-6">
                  <span className="text-4xl" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>500 FCFA</span>
                  <span className="text-muted-foreground ml-2">/ heure</span>
                </div>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center gap-2"><Check className="h-5 w-5 text-green-500" /> <span className="text-sm">Place standard couverte</span></li>
                  <li className="flex items-center gap-2"><Check className="h-5 w-5 text-green-500" /> <span className="text-sm">Accès 24/7</span></li>
                  <li className="flex items-center gap-2"><Check className="h-5 w-5 text-green-500" /> <span className="text-sm">Caméras de surveillance</span></li>
                </ul>
                <Button className="w-full" variant="outline" onClick={() => handleNavigate("/booking")}>Réserver Maintenant</Button>
              </CardContent>
            </Card>

            <Card className="relative border-primary border-2 shadow-xl scale-105">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white px-4 py-1 rounded-full text-sm">
                Populaire
              </div>
              <CardContent className="p-8">
                <h3 className="text-2xl mb-2" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>VIP</h3>
                <div className="mb-6">
                  <span className="text-4xl" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>1000 FCFA</span>
                  <span className="text-muted-foreground ml-2">/ heure</span>
                </div>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center gap-2"><Check className="h-5 w-5 text-green-500" /> <span className="text-sm">Place large près de l'entrée</span></li>
                  <li className="flex items-center gap-2"><Check className="h-5 w-5 text-green-500" /> <span className="text-sm">Service de voiturier (sur demande)</span></li>
                  <li className="flex items-center gap-2"><Check className="h-5 w-5 text-green-500" /> <span className="text-sm">Surveillance renforcée</span></li>
                  <li className="flex items-center gap-2"><Check className="h-5 w-5 text-green-500" /> <span className="text-sm">Bornes de recharge électrique</span></li>
                </ul>
                <Button className="w-full bg-primary hover:bg-primary/90" onClick={() => handleNavigate("/booking")}>Réserver VIP</Button>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary transition-all hover:shadow-lg">
              <CardContent className="p-8">
                <h3 className="text-2xl mb-2" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>Abonnement Mensuel</h3>
                <div className="mb-6">
                  <span className="text-4xl" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>50.000 FCFA</span>
                  <span className="text-muted-foreground ml-2">/ mois</span>
                </div>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center gap-2"><Check className="h-5 w-5 text-green-500" /> <span className="text-sm">Place réservée garantie</span></li>
                  <li className="flex items-center gap-2"><Check className="h-5 w-5 text-green-500" /> <span className="text-sm">Accès illimité</span></li>
                  <li className="flex items-center gap-2"><Check className="h-5 w-5 text-green-500" /> <span className="text-sm">Badges d'accès NFC inclus</span></li>
                </ul>
                <Button className="w-full" variant="outline" onClick={() => handleNavigate("/contact")}>Nous Contacter</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h4 className="mb-4" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                ParkWise
              </h4>
              <p className="text-gray-300 text-sm">
                Smart parking lot management solution for modern businesses.
              </p>
            </div>
            <div>
              <h4 className="mb-4" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                Product
              </h4>
              <ul className="space-y-2 text-sm text-gray-300">
                <li><a href="#features" onClick={() => onNavigateToSection("features")} className="hover:text-white cursor-pointer">Features</a></li>
                <li><a href="#pricing" onClick={() => onNavigateToSection("pricing")} className="hover:text-white cursor-pointer">Pricing</a></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                Company
              </h4>
              <ul className="space-y-2 text-sm text-gray-300">
                <li><a href="#about" onClick={() => onNavigateToSection("about")} className="hover:text-white cursor-pointer">About</a></li>
                <li><a href="/contact" className="hover:text-white">Contact</a></li>
                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                Follow Us
              </h4>
              <ul className="space-y-2 text-sm text-gray-300">
                <li><a href="#" className="hover:text-white">Twitter</a></li>
                <li><a href="#" className="hover:text-white">LinkedIn</a></li>
                <li><a href="#" className="hover:text-white">Facebook</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 mt-8 pt-8 text-center text-sm text-gray-400">
            © 2025 ParkWise. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}