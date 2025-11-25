package com.clemgithub.bnmg004.deploy.controller;

import com.clemgithub.bnmg004.deploy.service.DeploymentService;
import com.clemgithub.bnmg004.base.deploy.controller.DeploymentBaseController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.ResponseEntity;

@RestController
@RequestMapping(path = "/rest/deploy/", produces = "application/json")
public class DeploymentController extends DeploymentBaseController<DeploymentService> {

  public DeploymentController(DeploymentService deploymentService) {
    super(deploymentService);
  }
}
