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
      title: "Real-time Parking Monitoring",
      description: "Track parking spot availability in real-time with live updates and notifications.",
      icon: MapPin,
    },
    {
      title: "Online Booking & Payments",
      description: "Reserve parking spots in advance and pay securely online with multiple payment options.",
      icon: Clock,
    },
    {
      title: "Automated Gate Control",
      description: "Smart access control with automated gates and license plate recognition.",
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
                Smart Parking Lot Management
              </h1>
              <p className="text-xl text-muted-foreground mb-8">
                Control, monitor, and optimize your parking spaces in real time.
              </p>
              <div className="flex gap-4">
                <Button
                  size="lg"
                  className="bg-primary hover:bg-primary/90"
                  onClick={() => handleNavigate("/register")}
                >
                  Get Started
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => handleNavigate("/parking-map")}
                >
                  View Parking Spots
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
              Features
            </h2>
            <p className="text-xl text-muted-foreground">
              Everything you need to manage your parking lot efficiently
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

      {/* Parking Availability Preview */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl mb-4" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
              Real-Time Availability
            </h2>
            <p className="text-xl text-muted-foreground">Check parking spot status instantly</p>
          </div>

          <div className="grid grid-cols-10 gap-4 max-w-4xl mx-auto mb-8">
            {Array.from({ length: 40 }).map((_, index) => (
              <div
                key={index}
                className={`aspect-square rounded-lg ${index % 3 === 0 ? "bg-red-500" : "bg-accent"
                  } cursor-pointer hover:opacity-80 transition-opacity`}
                title={index % 3 === 0 ? "Occupied" : "Available"}
              />
            ))}
          </div>

          <div className="flex justify-center gap-8 mb-8">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-accent rounded" />
              <span className="text-sm text-muted-foreground">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded" />
              <span className="text-sm text-muted-foreground">Occupied</span>
            </div>
          </div>

          <div className="text-center">
            <Button onClick={() => handleNavigate("/parking-map")} variant="outline">
              View All Spots <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl mb-4" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
              Pricing Plans
            </h2>
            <p className="text-xl text-muted-foreground">Choose the perfect plan for your needs</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {pricingPlans.map((plan, index) => (
              <Card
                key={index}
                className={`relative ${plan.popular ? "border-primary border-2 shadow-xl scale-105" : "border-2"
                  }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white px-4 py-1 rounded-full text-sm">
                    Most Popular
                  </div>
                )}
                <CardContent className="p-8">
                  <h3 className="text-2xl mb-2" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                    {plan.name}
                  </h3>
                  <div className="mb-6">
                    <span className="text-4xl" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
                      {plan.price}
                    </span>
                    <span className="text-muted-foreground ml-2">/ {plan.period}</span>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <Check className="h-5 w-5 text-accent" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className={`w-full ${plan.popular ? "bg-primary hover:bg-primary/90" : ""
                      }`}
                    variant={plan.popular ? "default" : "outline"}
                    onClick={() => handleNavigate("/register")}
                  >
                    Get Started
                  </Button>
                </CardContent>
              </Card>
            ))}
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