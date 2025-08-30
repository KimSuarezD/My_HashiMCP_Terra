#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ErrorCode,
  McpError
} from "@modelcontextprotocol/sdk/types.js";

/**
 * HashiCorp MCP Server
 * 
 * A Model Context Protocol server providing tools for HashiCorp Terraform operations.
 * This server enables AI assistants to interact with Terraform configurations,
 * validate HCL syntax, and perform infrastructure as code operations.
 */

class HashiCorpMCPServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: "hashicorp-mcp-server",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
    this.setupErrorHandling();
  }

  private setupErrorHandling(): void {
    this.server.onerror = (error) => {
      console.error("[MCP Error]", error);
    };

    process.on("SIGINT", async () => {
      await this.server.close();
      process.exit(0);
    });
  }

  private setupToolHandlers(): void {
    // Handle tool listing
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: "terraform_validate",
            description: "Validate Terraform configuration files for syntax and basic consistency",
            inputSchema: {
              type: "object",
              properties: {
                config_path: {
                  type: "string",
                  description: "Path to the Terraform configuration directory"
                }
              },
              required: ["config_path"]
            }
          },
          {
            name: "terraform_plan",
            description: "Generate and show an execution plan for Terraform configuration",
            inputSchema: {
              type: "object",
              properties: {
                config_path: {
                  type: "string",
                  description: "Path to the Terraform configuration directory"
                },
                var_file: {
                  type: "string",
                  description: "Optional path to variable file"
                }
              },
              required: ["config_path"]
            }
          },
          {
            name: "terraform_init",
            description: "Initialize a Terraform working directory",
            inputSchema: {
              type: "object",
              properties: {
                config_path: {
                  type: "string",
                  description: "Path to the Terraform configuration directory"
                }
              },
              required: ["config_path"]
            }
          },
          {
            name: "hcl_format",
            description: "Format HCL configuration files according to standard conventions",
            inputSchema: {
              type: "object",
              properties: {
                file_path: {
                  type: "string",
                  description: "Path to the HCL file to format"
                }
              },
              required: ["file_path"]
            }
          }
        ]
      };
    });

    // Handle tool execution
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case "terraform_validate":
            return await this.handleTerraformValidate(args);
          case "terraform_plan":
            return await this.handleTerraformPlan(args);
          case "terraform_init":
            return await this.handleTerraformInit(args);
          case "hcl_format":
            return await this.handleHclFormat(args);
          default:
            throw new McpError(
              ErrorCode.MethodNotFound,
              `Unknown tool: ${name}`
            );
        }
      } catch (error) {
        if (error instanceof McpError) {
          throw error;
        }
        throw new McpError(
          ErrorCode.InternalError,
          `Tool execution failed: ${error}`
        );
      }
    });
  }

  private async handleTerraformValidate(args: any) {
    const { config_path } = args;
    
    return {
      content: [
        {
          type: "text",
          text: `[PLACEHOLDER] Terraform validate would be executed on: ${config_path}\n\nThis tool will validate Terraform configuration syntax and basic consistency checks.`
        }
      ]
    };
  }

  private async handleTerraformPlan(args: any) {
    const { config_path, var_file } = args;
    
    return {
      content: [
        {
          type: "text",
          text: `[PLACEHOLDER] Terraform plan would be executed on: ${config_path}${var_file ? ` with variables from: ${var_file}` : ''}\n\nThis tool will generate an execution plan showing what actions Terraform would take.`
        }
      ]
    };
  }

  private async handleTerraformInit(args: any) {
    const { config_path } = args;
    
    return {
      content: [
        {
          type: "text",
          text: `[PLACEHOLDER] Terraform init would be executed on: ${config_path}\n\nThis tool will initialize the Terraform working directory, downloading required providers and modules.`
        }
      ]
    };
  }

  private async handleHclFormat(args: any) {
    const { file_path } = args;
    
    return {
      content: [
        {
          type: "text",
          text: `[PLACEHOLDER] HCL format would be executed on: ${file_path}\n\nThis tool will format the HCL file according to standard conventions.`
        }
      ]
    };
  }

  async run(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    
    // Log to stderr since stdout is used for MCP communication
    console.error("HashiCorp MCP Server running on stdio");
  }
}

// Main execution
async function main(): Promise<void> {
  const server = new HashiCorpMCPServer();
  await server.run();
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});