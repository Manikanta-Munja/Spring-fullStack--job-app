package com.mani.Job_portal_app;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {
    @GetMapping("/api/test")
    public String greet(){
        return "hello hii hare krishna";
    }



    @PreAuthorize("hasRole('USER')")
    @GetMapping("/api/user")
    public String userAccess(){
        return "User role access granted";
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/api/admin")
    public String adminAccess(){
        return "Admin role access granted";
    }
}
