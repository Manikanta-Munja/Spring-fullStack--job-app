package com.mani.Job_portal_app.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import com.mani.Job_portal_app.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);
}
