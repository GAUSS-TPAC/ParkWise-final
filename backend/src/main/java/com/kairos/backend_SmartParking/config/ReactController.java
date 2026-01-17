package com.kairos.backend_SmartParking.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
public class ReactController {

    @RequestMapping(value = {"/", "/{path:[^\\.]*}"})
    public String redirect() {
        // Forward to index.html for client-side routing
        return "forward:/index.html";
    }
}