import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { MapPin, Phone, Mail, Clock } from "lucide-react";

export function ContactPage() {
  const faqs = [
    {
      question: "How do I make a reservation?",
      answer:
        "You can make a reservation through our booking page. Simply select your desired parking spot, choose the date and time, and complete the payment process.",
    },
    {
      question: "What payment methods do you accept?",
      answer:
        "We accept credit/debit cards, cash payments at the location, and mobile money transfers.",
    },
    {
      question: "Can I cancel my reservation?",
      answer:
        "Yes, you can cancel your reservation up to 2 hours before the scheduled time for a full refund. Cancellations made within 2 hours are subject to a 50% cancellation fee.",
    },
    {
      question: "Is there 24/7 access to the parking lot?",
      answer:
        "Yes, our parking lot is accessible 24 hours a day, 7 days a week. However, office hours for in-person support are from 8 AM to 10 PM.",
    },
    {
      question: "Do you offer monthly parking passes?",
      answer:
        "Yes, we offer monthly parking passes at discounted rates. Please contact us for more information about our subscription plans.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>Contact Us</h1>
            <p className="text-xl text-muted-foreground mt-4">
              We're here to help. Get in touch with our team.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            {/* Contact Form */}
            <Card>
              <CardHeader>
                <CardTitle style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                  Send us a message
                </CardTitle>
                <CardDescription>
                  Fill out the form and we'll get back to you within 24 hours
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input id="firstName" placeholder="John" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input id="lastName" placeholder="Doe" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="john@example.com" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" type="tel" placeholder="+1 (555) 000-0000" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input id="subject" placeholder="How can we help you?" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea
                      id="message"
                      placeholder="Tell us more about your inquiry..."
                      rows={5}
                    />
                  </div>

                  <Button type="submit" className="w-full bg-primary hover:bg-primary/90">
                    Send Message
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <div className="space-y-6">
              <div className="relative h-64 rounded-xl overflow-hidden">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1653212883731-4d5bc66e0181?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb250YWN0JTIwc3VwcG9ydCUyMG9mZmljZXxlbnwxfHx8fDE3NjMzNjI4NjB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                  alt="Contact support"
                  className="w-full h-full object-cover"
                />
              </div>

              <Card>
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <MapPin className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                        Address
                      </h3>
                      <p className="text-muted-foreground">
                        total Melen - Yaounde
                        <br />
                        Yaounde, Center Region
                        <br />
                        Cameroon
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Phone className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                        Phone
                      </h3>
                      <p className="text-muted-foreground">
                        Main: +237 672 17 19 34
                        <br />
                        Support: +237 672 17 19 34
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Mail className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                        Email
                      </h3>
                      <p className="text-muted-foreground">
                        General: info@parkingpro.com
                        <br />
                        Support: support@parkingpro.com
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Clock className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                        Business Hours
                      </h3>
                      <p className="text-muted-foreground">
                        Monday - Friday: 8:00 AM - 10:00 PM
                        <br />
                        Saturday: 9:00 AM - 4:00 PM
                        <br />
                        Sunday: Closed
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gray-200 h-96 rounded-xl flex items-center justify-center">
            <p className="text-muted-foreground">Map Location Placeholder</p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl mb-4" style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
              Frequently Asked Questions
            </h2>
            <p className="text-xl text-muted-foreground">
              Find answers to common questions
            </p>
          </div>

          <Card>
            <CardContent className="p-6">
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent>{faq.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
