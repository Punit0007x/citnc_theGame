#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "CITNCCampusStructures.h"
#include "CITNCCharacter.generated.h"

class USpringArmComponent;
class UCameraComponent;

UCLASS()
class CITNCCAMPUS_API ACITNCCharacter : public ACharacter
{
    GENERATED_BODY()
public:
    ACITNCCharacter();

    virtual void SetupPlayerInputComponent(UInputComponent* PlayerInputComponent) override;

protected:
    virtual void BeginPlay() override;

private:
    UPROPERTY(VisibleAnywhere)
    USpringArmComponent* SpringArm;

    UPROPERTY(VisibleAnywhere)
    UCameraComponent* FollowCamera;

    bool bTopDownView = false;
    bool bBuildMode = false;
    ECITNCBuildType CurrentBuildType = ECITNCBuildType::Tree;
    float BuildYaw = 0.0f;

    void MoveForward(float Value);
    void MoveRight(float Value);
    void InteractGate();
    void ToggleTopView();
    void ToggleBuildMode();
    void NextBuildItem();
    void RotateBuildItem();
    void PlaceBuildItem();
    void DeleteBuildItem();
};
