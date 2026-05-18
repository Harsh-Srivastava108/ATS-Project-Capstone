package com.ats.repository;

import com.ats.entity.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByUserId(Long userId);

    boolean existsByUserIdAndJobId(Long userId, Long jobId);

    java.util.Optional<Application> findByIdAndUserId(Long id, Long userId);
}