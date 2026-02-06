package com.clarity.todo;

import org.springframework.boot.SpringApplication;
import com.clarity.todo.api.RequestTracingFilter;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class TodoApplication {
  public static void main(String[] args) {
    SpringApplication.run(TodoApplication.class, args);
  }

  @Bean
  public FilterRegistrationBean<RequestTracingFilter> requestTracingFilter() {
    FilterRegistrationBean<RequestTracingFilter> registration = new FilterRegistrationBean<>();
    registration.setFilter(new RequestTracingFilter());
    registration.addUrlPatterns("/*");
    registration.setOrder(1);
    return registration;
  }
}
