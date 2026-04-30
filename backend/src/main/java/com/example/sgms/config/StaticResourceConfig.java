package com.example.sgms.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class StaticResourceConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Serve the project-root frontend (index.html, login.html, css/, js/, etc.)
        // FIRST, then fall back to the backend's bundled static resources.
        registry.addResourceHandler("/**")
                .addResourceLocations(
                        "file:../",
                        "file:../css/",
                        "file:../js/",
                        "classpath:/static/"
                )
                .setCachePeriod(0);
    }
}
