package com.ats.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String company;
    private String location;
    private Double salary;
    private String jobType;
    private String requirements;
    private String deadline;

    @Column(length = 1000)
    private String description;

    @OneToMany(mappedBy = "job")
    @JsonIgnore
    private List<Application> applications;
}