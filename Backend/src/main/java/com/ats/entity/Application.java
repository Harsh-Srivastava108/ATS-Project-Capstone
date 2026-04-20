package com.ats.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Application {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String resumeLink;

    
    private String applicantPhone;

    @Column(length = 1000)
    private String coverNote;

    @Enumerated(EnumType.STRING)
    private ApplicationStatus status;

    @ManyToOne
    @JoinColumn(name = "user_id")
    @JsonIgnoreProperties("password")
    private User user;

    @ManyToOne
    @JoinColumn(name = "job_id")
    private Job job;

    public enum ApplicationStatus {
        PENDING,
        SHORTLISTED,
        REJECTED,
        REVIEWED
    }
}