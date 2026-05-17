package com.artverse.config;

import com.artverse.entity.*;
import com.artverse.repository.ArtworkRepository;
import com.artverse.repository.CategoryRepository;
import com.artverse.repository.RoleRepository;
import com.artverse.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Component
public class DatabaseInitializer implements CommandLineRunner {
    private static final Logger logger = LoggerFactory.getLogger(DatabaseInitializer.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ArtworkRepository artworkRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // 1. Seed Roles
        if (roleRepository.count() == 0) {
            roleRepository.save(Role.builder().name(RoleName.ROLE_USER).build());
            roleRepository.save(Role.builder().name(RoleName.ROLE_ADMIN).build());
            logger.info("Database Seeding: Inserted standard Roles.");
        }

        // Retrieve Roles
        Role userRole = roleRepository.findByName(RoleName.ROLE_USER).orElseThrow();
        Role adminRole = roleRepository.findByName(RoleName.ROLE_ADMIN).orElseThrow();

        // 2. Seed Admin & Standard Users
        if (userRepository.count() == 0) {
            User admin = User.builder()
                    .username("admin")
                    .email("admin@artverse.com")
                    .password(passwordEncoder.encode("admin123"))
                    .firstName("Super")
                    .lastName("Admin")
                    .bio("Curator and Platform Moderator of ArtVerse.")
                    .profilePicture("https://api.dicebear.com/7.x/adventurer/svg?seed=admin")
                    .balance(new BigDecimal("500000.00")) // Indian Rupees (5 Lakhs)
                    .roles(Set.of(adminRole))
                    .build();

            User artist = User.builder()
                    .username("jane_artist")
                    .email("jane@artverse.com")
                    .password(passwordEncoder.encode("user123"))
                    .firstName("Jane")
                    .lastName("Doe")
                    .bio("Contemporary Oil Painter and Digital Illustrator inspired by dreamscapes.")
                    .profilePicture("https://api.dicebear.com/7.x/adventurer/svg?seed=jane")
                    .balance(new BigDecimal("150000.00")) // Indian Rupees (1.5 Lakhs)
                    .roles(Set.of(userRole))
                    .build();

            User collector = User.builder()
                    .username("john_doe")
                    .email("john@artverse.com")
                    .password(passwordEncoder.encode("user123"))
                    .firstName("John")
                    .lastName("Smith")
                    .bio("Art collector and blockchain enthusiast looking for dynamic digital pieces.")
                    .profilePicture("https://api.dicebear.com/7.x/adventurer/svg?seed=john")
                    .balance(new BigDecimal("250000.00")) // Indian Rupees (2.5 Lakhs)
                    .roles(Set.of(userRole))
                    .build();

            userRepository.saveAll(List.of(admin, artist, collector));
            logger.info("Database Seeding: Generated standard User profiles with INR balances.");
        }

        // 3. Seed Categories
        if (categoryRepository.count() == 0) {
            Category paintings = Category.builder()
                    .name("Paintings")
                    .description("Traditional oil, acrylic, and watercolor paintings on canvas.")
                    .imageUrl("https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=400&auto=format&fit=crop&q=80")
                    .build();

            Category sculptures = Category.builder()
                    .name("Sculptures")
                    .description("Stunning three-dimensional sculptures made of clay, marble, and metal.")
                    .imageUrl("https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?w=400&auto=format&fit=crop&q=80")
                    .build();

            Category digital = Category.builder()
                    .name("Digital Art")
                    .description("Cutting-edge digital paintings, 3D renderings, and modern vector designs.")
                    .imageUrl("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80")
                    .build();

            categoryRepository.saveAll(List.of(paintings, sculptures, digital));
            logger.info("Database Seeding: Inserted Categories.");
        }

        // 4. Seed Artworks
        if (artworkRepository.count() == 0) {
            User artistUser = userRepository.findByUsername("jane_artist").orElseThrow();
            Category paintingsCat = categoryRepository.findByName("Paintings").orElseThrow();
            Category digitalCat = categoryRepository.findByName("Digital Art").orElseThrow();

            Artwork art1 = Artwork.builder()
                    .title("Vibrant Solitude")
                    .description("An emotional oil portrait of a lone figure set against dynamic, colorful brushstrokes that invoke warmth and introspection.")
                    .price(new BigDecimal("15000.00")) // ₹15,000 INR
                    .tags("oil, portrait, dynamic, colorful")
                    .size("24 x 36 inches")
                    .category(paintingsCat)
                    .artist(artistUser)
                    .status(ArtworkStatus.AVAILABLE)
                    .approved(true)
                    .build();
            art1.addImage(ArtworkImage.builder().imageUrl("https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&auto=format&fit=crop&q=80").artwork(art1).build());

            Artwork art2 = Artwork.builder()
                    .title("Cyberpunk Genesis")
                    .description("A high-contrast neon vector depicting a future cityscape at twilight, populated by cybernetic interfaces.")
                    .price(new BigDecimal("45000.00")) // ₹45,000 INR
                    .tags("digital, neon, cyberpunk, cityscape")
                    .size("18 x 24 inches")
                    .category(digitalCat)
                    .artist(artistUser)
                    .status(ArtworkStatus.AVAILABLE)
                    .approved(true)
                    .build();
            art2.addImage(ArtworkImage.builder().imageUrl("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80").artwork(art2).build());

            Artwork art3 = Artwork.builder()
                    .title("Abstract Echoes")
                    .description("An acrylic abstraction exploring patterns of overlapping colors and transparent waves on canvas.")
                    .price(new BigDecimal("8500.00")) // ₹8,500 INR
                    .tags("acrylic, abstract, expressionism")
                    .size("12 x 12 inches")
                    .category(paintingsCat)
                    .artist(artistUser)
                    .status(ArtworkStatus.AVAILABLE)
                    .approved(true)
                    .build();
            art3.addImage(ArtworkImage.builder().imageUrl("https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=600&auto=format&fit=crop&q=80").artwork(art3).build());

            artworkRepository.saveAll(List.of(art1, art2, art3));
            logger.info("Database Seeding: Inserted pre-approved seed Artworks in INR.");
        }
    }
}
