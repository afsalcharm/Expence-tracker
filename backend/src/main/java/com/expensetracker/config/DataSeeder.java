package com.expensetracker.config;

import com.expensetracker.entity.Category;
import com.expensetracker.entity.TransactionType;
import com.expensetracker.repository.CategoryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataSeeder {

    private static final Logger logger = LoggerFactory.getLogger(DataSeeder.class);

    @Bean
    CommandLineRunner initDatabase(CategoryRepository categoryRepository) {
        return args -> {
            if (categoryRepository.count() == 0) {
                logger.info("Seeding predefined categories into the database...");
                categoryRepository.saveAll(List.of(
                        Category.builder().name("Food & Dining").type(TransactionType.EXPENSE).icon("fa-utensils").color("#ef4444").build(),
                        Category.builder().name("Transportation").type(TransactionType.EXPENSE).icon("fa-car").color("#3b82f6").build(),
                        Category.builder().name("Utilities").type(TransactionType.EXPENSE).icon("fa-bolt").color("#eab308").build(),
                        Category.builder().name("Entertainment").type(TransactionType.EXPENSE).icon("fa-film").color("#a855f7").build(),
                        Category.builder().name("Salary").type(TransactionType.INCOME).icon("fa-money-bill-wave").color("#10b981").build(),
                        Category.builder().name("Freelance").type(TransactionType.INCOME).icon("fa-laptop-code").color("#06b6d4").build(),
                        Category.builder().name("Investments").type(TransactionType.INCOME).icon("fa-chart-line").color("#f59e0b").build()
                ));
                logger.info("Predefined categories seeded successfully.");
            }
        };
    }
}
