{
  description = "Verify the standalone corruption reader demo";
  inputs.nixpkgs.url = "github:NixOS/nixpkgs/f20cd90e28fe0403873f473b29e42662cd86e8c4";
  outputs = { nixpkgs, ... }: {
    checks = nixpkgs.lib.genAttrs [ "x86_64-linux" "aarch64-linux" "aarch64-darwin" ] (system:
      let pkgs = import nixpkgs { inherit system; }; in {
        site = pkgs.runCommand "corruption-reader-demo-check" {
          nativeBuildInputs = [ pkgs.nodejs ];
          src = nixpkgs.lib.fileset.toSource {
            root = ./.;
            fileset = nixpkgs.lib.fileset.unions [ ./index.html ./icon.png ./preview.png ./verify.mjs ];
          };
        } ''
          cd "$src"
          node verify.mjs
          touch "$out"
        '';
      });
  };
}
