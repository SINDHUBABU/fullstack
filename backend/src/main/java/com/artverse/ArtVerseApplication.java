package com.artverse;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.transaction.annotation.EnableTransactionManagement;

@SpringBootApplication
@EnableTransactionManagement
public class ArtVerseApplication {
    public static void main(String[] args) {
        SpringApplication.run(ArtVerseApplication.class, args);
    }
}
