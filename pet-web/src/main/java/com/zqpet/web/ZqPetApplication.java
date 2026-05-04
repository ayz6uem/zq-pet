package com.zqpet.web;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan(basePackages = {"com.zqpet"})
@MapperScan(basePackages = {"com.zqpet.mapper"})
@EnableCaching
public class ZqPetApplication {

    public static void main(String[] args) {
        SpringApplication.run(ZqPetApplication.class, args);
    }
}
