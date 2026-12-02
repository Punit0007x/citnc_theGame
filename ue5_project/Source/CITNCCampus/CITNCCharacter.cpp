#include "CITNCCharacter.h"
#include "CITNCGate.h"
#include "Camera/CameraComponent.h"
#include "Engine/Engine.h"
#include "EngineUtils.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "GameFramework/PlayerController.h"
#include "GameFramework/SpringArmComponent.h"

ACITNCCharacter::ACITNCCharacter()
{
    PrimaryActorTick.bCanEverTick = false;

    bUseControllerRotationYaw = false;
    GetCharacterMovement()->bOrientRotationToMovement = true;
    GetCharacterMovement()->MaxWalkSpeed = 750.f;

    SpringArm = CreateDefaultSubobject<USpringArmComponent>(TEXT("SpringArm"));
    SpringArm->SetupAttachment(RootComponent);
    SpringArm->TargetArmLength = 520.f;
    SpringArm->bUsePawnControlRotation = true;
    SpringArm->SetRelativeRotation(FRotator(-18.f, 0.f, 0.f));

    FollowCamera = CreateDefaultSubobject<UCameraComponent>(TEXT("FollowCamera"));
    FollowCamera->SetupAttachment(SpringArm);
}

void ACITNCCharacter::BeginPlay()
{
    Super::BeginPlay();
    // Spawn outside Gate 1 facing north (-X) into the CITNC campus
    SetActorLocation(FVector(6400.f, -1200.f, 110.f));
    if (AController* PC = GetController())
    {
        PC->SetControlRotation(FRotator(-12.f, 180.f, 0.f));
    }
}

void ACITNCCharacter::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
    Super::SetupPlayerInputComponent(PlayerInputComponent);

    PlayerInputComponent->BindAxis("MoveForward", this, &ACITNCCharacter::MoveForward);
    PlayerInputComponent->BindAxis("MoveRight", this, &ACITNCCharacter::MoveRight);
    PlayerInputComponent->BindAxis("Turn", this, &APawn::AddControllerYawInput);
    PlayerInputComponent->BindAxis("LookUp", this, &APawn::AddControllerPitchInput);

    PlayerInputComponent->BindAction("Jump", IE_Pressed, this, &ACharacter::Jump);
    PlayerInputComponent->BindAction("Jump", IE_Released, this, &ACharacter::StopJumping);
    PlayerInputComponent->BindAction("Interact", IE_Pressed, this, &ACITNCCharacter::InteractGate);
    PlayerInputComponent->BindAction("ToggleTopView", IE_Pressed, this, &ACITNCCharacter::ToggleTopView);
    PlayerInputComponent->BindAction("ToggleBuildMode", IE_Pressed, this, &ACITNCCharacter::ToggleBuildMode);
    PlayerInputComponent->BindAction("NextBuildItem", IE_Pressed, this, &ACITNCCharacter::NextBuildItem);
    PlayerInputComponent->BindAction("RotateBuildItem", IE_Pressed, this, &ACITNCCharacter::RotateBuildItem);
    PlayerInputComponent->BindAction("PlaceBuildItem", IE_Pressed, this, &ACITNCCharacter::PlaceBuildItem);
    PlayerInputComponent->BindAction("DeleteBuildItem", IE_Pressed, this, &ACITNCCharacter::DeleteBuildItem);
}

void ACITNCCharacter::MoveForward(float Value)
{
    if (Controller && Value != 0.0f)
    {
        const FRotator YawRot(0, Controller->GetControlRotation().Yaw, 0);
        const FVector Dir = FRotationMatrix(YawRot).GetUnitAxis(EAxis::X);
        AddMovementInput(Dir, Value);
    }
}

void ACITNCCharacter::MoveRight(float Value)
{
    if (Controller && Value != 0.0f)
    {
        const FRotator YawRot(0, Controller->GetControlRotation().Yaw, 0);
        const FVector Dir = FRotationMatrix(YawRot).GetUnitAxis(EAxis::Y);
        AddMovementInput(Dir, Value);
    }
}

void ACITNCCharacter::InteractGate()
{
    for (TActorIterator<ACITNCGate> It(GetWorld()); It; ++It)
    {
        if (FVector::Dist(GetActorLocation(), It->GetActorLocation()) < 1400.f)
        {
            It->ToggleGate();
            break;
        }
    }
}

void ACITNCCharacter::ToggleTopView()
{
    bTopDownView = !bTopDownView;
    SpringArm->TargetArmLength = bTopDownView ? 9500.f : 520.f;
    SpringArm->bUsePawnControlRotation = !bTopDownView;
    if (bTopDownView)
    {
        SpringArm->SetWorldRotation(FRotator(-85.f, 180.f, 0.f));
    }
}

void ACITNCCharacter::ToggleBuildMode()
{
    bBuildMode = !bBuildMode;
    if (APlayerController* PC = Cast<APlayerController>(GetController()))
    {
        PC->bShowMouseCursor = bBuildMode;
        PC->bEnableClickEvents = bBuildMode;
    }
    if (GEngine)
    {
        GEngine->AddOnScreenDebugMessage(1, 3.0f, FColor::Cyan,
            bBuildMode ? TEXT("Campus Builder ON (LMB=Place, RMB=Delete, Tab=Next Item, R=Rotate)") : TEXT("Campus Builder OFF"));
    }
}

void ACITNCCharacter::NextBuildItem()
{
    const uint8 NextIdx = (static_cast<uint8>(CurrentBuildType) + 1) % 7;
    CurrentBuildType = static_cast<ECITNCBuildType>(NextIdx);
    if (GEngine)
    {
        GEngine->AddOnScreenDebugMessage(2, 2.5f, FColor::Yellow,
            FString::Printf(TEXT("Selected Build Item Index: %d (0=Road,1=Tree,2=Grass,3=Shed,4=Hostel4F,5=Canteen,6=Gate)"), NextIdx));
    }
}

void ACITNCCharacter::RotateBuildItem()
{
    BuildYaw = FMath::Fmod(BuildYaw + 45.f, 360.f);
}

void ACITNCCharacter::PlaceBuildItem()
{
    if (!bBuildMode) return;
    APlayerController* PC = Cast<APlayerController>(GetController());
    if (!PC) return;

    FHitResult Hit;
    if (PC->GetHitResultUnderCursor(ECC_Visibility, false, Hit))
    {
        FVector Loc = Hit.ImpactPoint;
        Loc.X = FMath::GridSnap(Loc.X, 200.f);
        Loc.Y = FMath::GridSnap(Loc.Y, 200.f);
        Loc.Z = 0.f;

        const FRotator Rot(0.f, BuildYaw, 0.f);
        UWorld* W = GetWorld();
        switch (CurrentBuildType)
        {
        case ECITNCBuildType::Road: W->SpawnActor<ACITNCRoadSegment>(ACITNCRoadSegment::StaticClass(), Loc, Rot); break;
        case ECITNCBuildType::Tree: W->SpawnActor<ACITNCTree>(ACITNCTree::StaticClass(), Loc, Rot); break;
        case ECITNCBuildType::GrassField: W->SpawnActor<ACITNCGrassField>(ACITNCGrassField::StaticClass(), Loc, Rot); break;
        case ECITNCBuildType::Shed: W->SpawnActor<ACITNCShedBuilding>(ACITNCShedBuilding::StaticClass(), Loc, Rot); break;
        case ECITNCBuildType::Hostel4Floor: W->SpawnActor<ACITNCHostelBuilding>(ACITNCHostelBuilding::StaticClass(), Loc, Rot); break;
        case ECITNCBuildType::CanteenSloped: W->SpawnActor<ACITNCCanteenBuilding>(ACITNCCanteenBuilding::StaticClass(), Loc, Rot); break;
        case ECITNCBuildType::Gate: W->SpawnActor<ACITNCGate>(ACITNCGate::StaticClass(), Loc, Rot); break;
        }
    }
}

void ACITNCCharacter::DeleteBuildItem()
{
    if (!bBuildMode) return;
    APlayerController* PC = Cast<APlayerController>(GetController());
    if (!PC) return;

    FHitResult Hit;
    if (PC->GetHitResultUnderCursor(ECC_Visibility, false, Hit))
    {
        if (AActor* Actor = Hit.GetActor())
        {
            if (Actor->IsA(ACITNCBuildingBase::StaticClass()) || Actor->IsA(ACITNCGate::StaticClass()))
            {
                if (!Actor->IsA(ACITNCMainBuilding::StaticClass()))
                {
                    Actor->Destroy();
                }
            }
        }
    }
}
