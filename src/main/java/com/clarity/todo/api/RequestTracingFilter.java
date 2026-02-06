package com.clarity.todo.api;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.web.filter.OncePerRequestFilter;

public class RequestTracingFilter extends OncePerRequestFilter {
  private static final Logger logger = LoggerFactory.getLogger(RequestTracingFilter.class);

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
      throws ServletException, IOException {
    String traceId = request.getHeader("X-Trace-Id");
    if (traceId == null || traceId.isBlank()) {
      traceId = UUID.randomUUID().toString();
    }

    long start = System.currentTimeMillis();
    MDC.put("traceId", traceId);
    response.setHeader("X-Trace-Id", traceId);
    try {
      filterChain.doFilter(request, response);
    } finally {
      long duration = System.currentTimeMillis() - start;
      logger.info("{} {} -> {} ({}ms)", request.getMethod(), request.getRequestURI(), response.getStatus(), duration);
      MDC.remove("traceId");
    }
  }
}
