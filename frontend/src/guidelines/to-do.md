# Also Update These Files:


1. RegisterPage.tsx:
tsx

// Change this:
<Button onClick={() => onNavigate("login")}>Already have an account? Login</Button>

// To this:
<Link to="/login">
  <Button variant="link">Already have an account? Login</Button>
</Link>

3. HomePage.tsx:
tsx

// Change all onClick navigations to Links
import { Link } from "react-router-dom";

// Instead of:
<Button onClick={() => onNavigate("parking-map")}>View Parking Map</Button>

// Use:
<Link to="/parking-map">
  <Button>View Parking Map</Button>
</Link>

Now your application will have:

    ✅ Proper URLs in the address bar

    ✅ Bookmarkable pages

    ✅ Browser history navigation (back/forward)

    ✅ Page refresh persistence

    ✅ Clean separation between public and admin routes

    ✅ SEO-friendly URLs


# First, let's complete the React Router setup:
Update any remaining components that use onNavigate:

LoginPage.tsx:
tsx

import { useNavigate, Link } from "react-router-dom";

export function LoginPage({ onLogin }: { onLogin: (email: string, password: string) => boolean }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onLogin(email, password)) {
      navigate("/dashboard"); // Use navigate instead of onNavigate
    }
  };

  return (
    <div>
      {/* ... form fields ... */}
      <Button type="submit">Login</Button>
      
      {/* Change this: */}
      <div className="text-center mt-4">
        <Link to="/register">
          <Button variant="link">Create an account</Button>
        </Link>
      </div>
    </div>
  );
}

RegisterPage.tsx:
tsx

import { useNavigate, Link } from "react-router-dom";

export function RegisterPage({ onRegister }: { onRegister: (data: any) => boolean }) {
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onRegister(formData)) {
      navigate("/login"); // Use navigate instead of onNavigate
    }
  };

  return (
    <div>
      {/* ... form fields ... */}
      
      {/* Change this: */}
      <div className="text-center mt-4">
        <Link to="/login">
          <Button variant="link">Already have an account? Login</Button>
        </Link>
      </div>
    </div>
  );
}

HomePage.tsx:
tsx

import { Link } from "react-router-dom";

export function HomePage() {
  return (
    <div>
      {/* Change all onClick handlers to Links */}
      <Link to="/parking-map">
        <Button>View Parking Map</Button>
      </Link>
      
      <Link to="/booking">
        <Button variant="outline">Book Now</Button>
      </Link>
      
      <Link to="/login">
        <Button>Login</Button>
      </Link>
    </div>
  );
}

Now for Spring Boot Configuration:

Once your React frontend is ready, build it and configure Spring Boot:
1. Build your React app:
bash

npm run build
# or
yarn build

This creates a build or dist folder with static files.
2. Copy the build folder to Spring Boot:

Copy the contents of your React build folder to:
src/main/resources/static/ in your Spring Boot project.
3. Create a Spring Boot Controller:

ReactController.java:
java

package com.yourpackage.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
public class ReactController {
    
    @RequestMapping(value = {"/", "/{path:[^\\.]*}"})
    public String redirect() {
        // Forward to index.html for all non-API routes
        return "forward:/index.html";
    }
}

4. Configure Spring Boot Application:

Application.java or main class:
java

package com.yourpackage;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@SpringBootApplication
public class Application {
    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }
    
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/**")
                        .allowedOrigins("http://localhost:3000") // React dev server
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                        .allowedHeaders("*")
                        .allowCredentials(true);
            }
        };
    }
}

5. Or use WebMvcConfigurer (Alternative approach):

WebConfig.java:
java

package com.yourpackage.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    
    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        // Map all non-API routes to index.html
        registry.addViewController("/")
                .setViewName("forward:/index.html");
        registry.addViewController("/{x:[\\w\\-]+}")
                .setViewName("forward:/index.html");
        registry.addViewController("/{x:^(?!api$).*$}/**/{y:[\\w\\-]+}")
                .setViewName("forward:/index.html");
    }
}

6. application.properties:
properties

# Server port
server.port=8080

# Static resources
spring.web.resources.static-locations=classpath:/static/
spring.web.resources.cache.period=3600

# Disable thymeleaf if not using it
spring.thymeleaf.enabled=false

7. Folder Structure:
text

src/main/resources/
├── static/
│   ├── index.html
│   ├── static/
│   │   ├── css/
│   │   ├── js/
│   │   └── media/
│   └── asset-manifest.json
└── application.properties

8. For development (CORS setup):

If you're running React on localhost:3000 and Spring Boot on localhost:8080:
java

@Configuration
public class CorsConfig {
    
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/**")
                        .allowedOrigins("http://localhost:3000")
                        .allowedMethods("*")
                        .allowedHeaders("*")
                        .allowCredentials(true);
            }
        };
    }
}

Deployment Steps:

    Build React: npm run build

    Copy all files from build/ to src/main/resources/static/

    Build Spring Boot: mvn clean package or ./gradlew build

    Run the JAR: java -jar target/your-app.jar

Summary:

Your Spring Boot app will:

    Serve API requests at /api/**

    Serve static React files from /static/

    Forward all other requests to index.html (for React Router)

    Handle client-side routing correctly

Now test your React app with the new routing! Try:

    Navigating between pages

    Refreshing pages (should stay on same route)

    Bookmarking URLs

    Using browser back/forward buttons

If you share your Spring Boot structure, I can provide more specific configuration!
