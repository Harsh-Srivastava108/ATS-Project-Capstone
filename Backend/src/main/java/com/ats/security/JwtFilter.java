package com.ats.security;

import com.ats.entity.User;
import com.ats.repository.UserRepository;
import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
public class JwtFilter implements Filter {

    @Autowired
    private UserRepository userRepository;

    /**
     * WHAT CHANGED:
     *   Old: JwtUtil.extractEmail(token)  ← static call
     *   New: jwtUtil.extractEmail(token)  ← injected instance
     *
     *   JwtUtil is now a @Component, so it must be @Autowired here.
     *   Static calls no longer work because the key is built from
     *   @Value fields that only exist on the Spring-managed instance.
     */
    @Autowired
    private JwtUtil jwtUtil;

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {

        HttpServletRequest  req = (HttpServletRequest)  request;
        HttpServletResponse res = (HttpServletResponse) response;

        String header = req.getHeader("Authorization");

        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);

            try {
                String email = jwtUtil.extractEmail(token);

                User user = userRepository
                    .findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));

                req.setAttribute("userId",   user.getId());
                req.setAttribute("userRole", jwtUtil.extractRole(token));

            } catch (Exception e) {
                res.setStatus(HttpServletResponse.SC_FORBIDDEN);
                res.setContentType("application/json");
                res.getWriter().write("{\"message\": \"Invalid or expired token.\"}");
                return;
            }
        }

        chain.doFilter(request, response);
    }
}