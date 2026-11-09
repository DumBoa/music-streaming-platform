package com.hyx.music;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class MusicStreamingPlatformApplication {

	public static void main(String[] args) {
		SpringApplication.run(MusicStreamingPlatformApplication.class, args);
	}

}
